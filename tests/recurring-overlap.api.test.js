import {afterEach, beforeEach, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {startServer} from './server-helper.js';

const WEEKS = ['2030-05-06', '2030-05-13', '2030-05-20', '2030-05-27'];
const slot = {roomId: 1, owner: 'Nam', startTime: '09:00', endTime: '10:00'};

describe('Recurring booking overlaps', () => {
  let server;
  beforeEach(async () => {
    server = await startServer();
  });
  afterEach(async () => {
    await server.stop();
  });

  const post = (body) => server.api('/api/bookings', {method: 'POST', body: JSON.stringify({...slot, ...body})});
  const bookSingle = (date, extra = {}) => post({title: 'Lịch đơn', date, ...extra});
  const bookSeries = (extra = {}) =>
    post({title: 'Lịch lặp', date: WEEKS[0], repeatWeekly: true, weeks: WEEKS.length, ...extra});
  const activeDates = async (title) =>
    (await server.api('/api/bookings')).body
      .filter((booking) => booking.title === title && booking.status === 'booked')
      .map((booking) => booking.date);

  const assertPartialConflict = (response, conflictDates) => {
    assert.equal(response.status, 409);
    assert.equal(response.body.partialConflict, true);
    assert.deepEqual(response.body.conflictDates, conflictDates);
    assert.deepEqual(response.body.availableDates, WEEKS.filter((date) => !conflictDates.includes(date)));
  };

  it('reports the later week already taken by a single booking and books nothing yet', async () => {
    assert.equal((await bookSingle(WEEKS[1])).status, 201);

    assertPartialConflict(await bookSeries(), [WEEKS[1]]);
    assert.deepEqual(await activeDates('Lịch lặp'), []);
    assert.deepEqual(await activeDates('Lịch đơn'), [WEEKS[1]]);
  });

  it('reports only the first week when only the first week is taken', async () => {
    assert.equal((await bookSingle(WEEKS[0])).status, 201);

    assertPartialConflict(await bookSeries(), [WEEKS[0]]);
    assert.deepEqual(await activeDates('Lịch lặp'), []);
  });

  it('reports a later week that overlaps only part of the time slot', async () => {
    assert.equal((await bookSingle(WEEKS[2], {startTime: '09:30', endTime: '10:30'})).status, 201);

    assertPartialConflict(await bookSeries(), [WEEKS[2]]);
  });

  it('reports the shared weeks of two recurring bookings', async () => {
    assert.equal((await bookSeries({title: 'Lịch lặp có trước', date: WEEKS[2], weeks: 2})).status, 201);

    assertPartialConflict(await bookSeries(), [WEEKS[2], WEEKS[3]]);
  });

  it('books only the free weeks after the user confirms, keeping the existing booking', async () => {
    assert.equal((await bookSingle(WEEKS[1])).status, 201);

    const confirmed = await bookSeries({skipConflicts: true});
    assert.equal(confirmed.status, 201);
    assert.equal(confirmed.body.createdCount, 3);
    assert.deepEqual(confirmed.body.dates, [WEEKS[0], WEEKS[2], WEEKS[3]]);
    assert.deepEqual(await activeDates('Lịch lặp'), [WEEKS[0], WEEKS[2], WEEKS[3]]);
    assert.deepEqual(await activeDates('Lịch đơn'), [WEEKS[1]]);
  });

  it('refuses a series when every week is taken', async () => {
    assert.equal((await bookSeries({title: 'Lịch lặp có trước'})).status, 201);

    const response = await bookSeries({skipConflicts: true});
    assert.equal(response.status, 409);
    assert.equal(response.body.partialConflict, undefined);
    assert.deepEqual(await activeDates('Lịch lặp'), []);
  });

  it('refuses a single booking on any week of an existing series', async () => {
    assert.equal((await bookSeries()).status, 201);

    for (const date of WEEKS) {
      assert.equal((await bookSingle(date)).status, 409);
    }
    assert.deepEqual(await activeDates('Lịch đơn'), []);
  });

  it('books every week when nearby bookings do not overlap', async () => {
    assert.equal((await bookSingle(WEEKS[1], {startTime: '08:00', endTime: '09:00'})).status, 201);
    assert.equal((await bookSingle(WEEKS[1], {startTime: '10:00', endTime: '11:00'})).status, 201);
    assert.equal((await bookSingle(WEEKS[2], {roomId: 2})).status, 201);
    assert.equal((await bookSingle('2030-05-21')).status, 201);

    const response = await bookSeries();
    assert.equal(response.status, 201);
    assert.deepEqual(response.body.dates, WEEKS);
  });

  it('ignores a cancelled booking when checking the weeks', async () => {
    assert.equal((await bookSingle(WEEKS[1])).status, 201);
    const target = (await server.api('/api/bookings')).body.find((booking) => booking.date === WEEKS[1]);
    assert.equal((await server.api(`/api/bookings/${target.id}/cancel`, {method: 'PATCH'})).status, 200);

    const response = await bookSeries();
    assert.equal(response.status, 201);
    assert.deepEqual(response.body.dates, WEEKS);
  });
});
