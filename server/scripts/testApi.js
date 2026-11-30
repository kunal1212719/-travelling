import http from 'http';
import { app, server, startServer, gracefulShutdown } from '../server.js';

const PORT = 5005; // dedicated test port

const request = ({ method, path, body, token }) => {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : '';
    const headers = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    if (body) {
      headers['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: PORT,
        path,
        method,
        headers,
      },
      (res) => {
        const chunks = [];
        res.on('data', (d) => chunks.push(d));
        res.on('end', () => {
          const buffer = Buffer.concat(chunks);
          const contentType = res.headers['content-type'] || '';
          let data;
          if (contentType.includes('application/json')) {
            try {
              data = JSON.parse(buffer.toString());
            } catch (e) {
              data = buffer.toString();
            }
          } else {
            data = buffer;
          }
          resolve({ status: res.statusCode, headers: res.headers, body: data });
        });
      }
    );

    req.on('error', (err) => reject(err));
    if (postData) {
      req.write(postData);
    }
    req.end();
  });
};

const runAllTests = async () => {
  console.log('\n===============================================');
  console.log('   STARTING AUTOMATED END-TO-END API SUITE     ');
  console.log('===============================================\n');

  let passed = 0;
  let failed = 0;

  const assert = (condition, testName, extraInfo = '') => {
    if (condition) {
      console.log(`  [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${testName} ${extraInfo}`);
      failed++;
    }
  };

  try {
    // Start server on dedicated test port
    await startServer(PORT);
    console.log(`Test server running on port ${PORT}`);

    // 1. Health check
    const health = await request({ method: 'GET', path: '/api/health' });
    assert(health.status === 200 && health.body.status === 'ok', 'GET /api/health');

    // 2. Register User 1
    const testEmail1 = `traveler_${Date.now()}@example.com`;
    const regRes = await request({
      method: 'POST',
      path: '/api/auth/register',
      body: {
        name: 'Sarah Connor',
        email: testEmail1,
        password: 'Password123!',
      },
    });
    assert(regRes.status === 201 && regRes.body.token, 'POST /api/auth/register', JSON.stringify(regRes.body));
    const token1 = regRes.body.token;

    // 3. Login
    const loginRes = await request({
      method: 'POST',
      path: '/api/auth/login',
      body: { email: testEmail1, password: 'Password123!' },
    });
    assert(loginRes.status === 200 && loginRes.body.token, 'POST /api/auth/login');

    // 4. GET /api/auth/me
    const meRes = await request({ method: 'GET', path: '/api/auth/me', token: token1 });
    assert(meRes.status === 200 && meRes.body.user.email === testEmail1, 'GET /api/auth/me');

    // 5. Create Trip
    const start = new Date();
    const end = new Date();
    end.setDate(start.getDate() + 4);

    const tripRes = await request({
      method: 'POST',
      path: '/api/trips',
      token: token1,
      body: {
        title: 'Swiss Alps Hiking Expedition',
        destination: 'Zermatt, Switzerland',
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        currency: 'CHF',
        budget: 2500,
      },
    });
    assert(tripRes.status === 201 && tripRes.body.data._id, 'POST /api/trips (Create Trip)');
    const tripId = tripRes.body.data._id;

    // 6. GET /api/trips
    const myTripsRes = await request({ method: 'GET', path: '/api/trips', token: token1 });
    assert(myTripsRes.status === 200 && myTripsRes.body.data.length >= 1, 'GET /api/trips (List trips)');

    // 7. Add Activity to Day 1
    const actRes1 = await request({
      method: 'POST',
      path: `/api/trips/${tripId}/activities`,
      token: token1,
      body: {
        dayNumber: 1,
        title: 'Gornergrat Cogwheel Train Ride',
        category: 'Sightseeing',
        time: '10:00',
        location: 'Gornergrat Bahn Station, Zermatt',
        cost: 110,
        notes: 'Magnificent view of the Matterhorn peak.',
      },
    });
    assert(actRes1.status === 201 && actRes1.body.data._id, 'POST /api/trips/:id/activities (Add Activity)');
    const act1Id = actRes1.body.data._id;

    // Add Activity 2 to Day 1
    const actRes2 = await request({
      method: 'POST',
      path: `/api/trips/${tripId}/activities`,
      token: token1,
      body: {
        dayNumber: 1,
        title: 'Traditional Swiss Cheese Fondue Dinner',
        category: 'Food & Dining',
        time: '19:00',
        location: 'Restaurant Whymper-Stube',
        cost: 65,
        notes: 'Classic Gruyere and Vacherin blend.',
      },
    });
    assert(actRes2.status === 201 && actRes2.body.data._id, 'POST /api/trips/:id/activities (Add Second Activity)');
    const act2Id = actRes2.body.data._id;

    // 8. Reorder Activities
    const reorderRes = await request({
      method: 'PATCH',
      path: `/api/trips/${tripId}/activities/reorder`,
      token: token1,
      body: {
        dayNumber: 1,
        activities: [
          { id: act2Id, order: 0 },
          { id: act1Id, order: 1 },
        ],
      },
    });
    assert(reorderRes.status === 200 && reorderRes.body.data.length >= 2, 'PATCH /api/trips/:id/activities/reorder');

    // 9. Budget breakdown calculation
    const budgetRes = await request({ method: 'GET', path: `/api/trips/${tripId}/budget`, token: token1 });
    assert(
      budgetRes.status === 200 && budgetRes.body.data.totalSpent === 175 && budgetRes.body.data.remainingBudget === 2325,
      'GET /api/trips/:id/budget (Calculated 110 + 65 = 175 CHF)',
      JSON.stringify(budgetRes.body)
    );

    // 10. Packing Items
    const packAdd = await request({
      method: 'POST',
      path: `/api/trips/${tripId}/packing`,
      token: token1,
      body: { label: 'Thermal Base Layer & Waterproof Hiking Boots', category: 'Clothing' },
    });
    assert(packAdd.status === 201 && packAdd.body.data._id, 'POST /api/trips/:id/packing (Add Packing item)');
    const packItemId = packAdd.body.data._id;

    const packPut = await request({
      method: 'PUT',
      path: `/api/trips/${tripId}/packing/${packItemId}`,
      token: token1,
      body: { isPacked: true },
    });
    assert(packPut.status === 200 && packPut.body.data.isPacked === true, 'PUT /api/trips/:id/packing/:itemId (Toggle Packed)');

    // 11. Public sharing link toggle
    const shareRes = await request({
      method: 'PATCH',
      path: `/api/trips/${tripId}/share`,
      token: token1,
      body: { isPublic: true },
    });
    assert(shareRes.status === 200 && shareRes.body.data.shareToken, 'PATCH /api/trips/:id/share (Enable Public Share)');
    const shareToken = shareRes.body.data.shareToken;

    // 12. Read-only Public View without any token
    const publicTripRes = await request({
      method: 'GET',
      path: `/api/public/trips/${shareToken}`,
    });
    assert(
      publicTripRes.status === 200 && publicTripRes.body.data.title === 'Swiss Alps Hiking Expedition',
      'GET /api/public/trips/:shareToken (Anonymous Public Itinerary Read)'
    );

    // 13. PDF Stream Generation
    const pdfRes = await request({
      method: 'GET',
      path: `/api/trips/${tripId}/itinerary.pdf`,
      token: token1,
    });
    assert(
      pdfRes.status === 200 &&
        pdfRes.headers['content-type'] === 'application/pdf' &&
        Buffer.isBuffer(pdfRes.body) &&
        pdfRes.body.length > 500,
      'GET /api/trips/:id/itinerary.pdf (Streamed PDF Kit Document)'
    );

    // 14. Security: Register User 2 and attempt unauthorized access to User 1's trip
    const regUser2 = await request({
      method: 'POST',
      path: '/api/auth/register',
      body: { name: 'Unauthorized Intruder', email: `intruder_${Date.now()}@example.com`, password: 'password123' },
    });
    const token2 = regUser2.body.token;

    const unauthorizedDelete = await request({
      method: 'DELETE',
      path: `/api/trips/${tripId}`,
      token: token2,
    });
    assert(
      unauthorizedDelete.status === 403,
      'SECURITY: Non-collaborator blocked from deleting another user’s trip (403 Forbidden)'
    );

    // 15. Invite User 2 to collaborate
    const inviteRes = await request({
      method: 'POST',
      path: `/api/trips/${tripId}/invites`,
      token: token1,
      body: { email: regUser2.body.user.email, role: 'editor' },
    });
    assert(inviteRes.status === 201 && inviteRes.body.data.token, 'POST /api/trips/:id/invites (Send Invite)');

    const acceptRes = await request({
      method: 'POST',
      path: `/api/invites/${inviteRes.body.data.token}/accept`,
      token: token2,
    });
    assert(acceptRes.status === 200, 'POST /api/invites/:token/accept (Accept Invite)');

    // Now User 2 (as editor) can add an activity!
    const editorActRes = await request({
      method: 'POST',
      path: `/api/trips/${tripId}/activities`,
      token: token2,
      body: {
        dayNumber: 2,
        title: 'Glacier Paradise Cable Car',
        cost: 85,
        category: 'Activity',
      },
    });
    assert(editorActRes.status === 201, 'RBAC: Accepted Editor can add activities to collaborated trip');

    // But User 2 (Editor) cannot delete the trip! Only Owner can.
    const editorDeleteRes = await request({
      method: 'DELETE',
      path: `/api/trips/${tripId}`,
      token: token2,
    });
    assert(editorDeleteRes.status === 403, 'RBAC: Editor forbidden from deleting trip (Only Owner permitted)');

  } catch (error) {
    console.error('Fatal test error:', error);
    failed++;
  } finally {
    console.log('\n===============================================');
    console.log(`  API TEST SUMMARY: ${passed} PASSED | ${failed} FAILED`);
    console.log('===============================================\n');
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
};

runAllTests();
