import EventEmitter from 'events';

class TripEventEmitter extends EventEmitter {}

export const tripEvents = new TripEventEmitter();

// Set default max listeners
tripEvents.setMaxListeners(20);

// Audit & activity logging listeners
tripEvents.on('trip:created', ({ trip, user }) => {
  console.log(`[EVENT] Trip created: "${trip.title}" (${trip._id}) by user ${user?.name || user?._id}`);
});

tripEvents.on('trip:deleted', ({ tripId, userId }) => {
  console.log(`[EVENT] Trip deleted: ${tripId} by user ${userId}`);
});

tripEvents.on('activity:added', ({ tripId, activity }) => {
  console.log(`[EVENT] Activity added to trip ${tripId}: "${activity.title}" on Day ${activity.dayNumber}`);
});

tripEvents.on('activity:reordered', ({ tripId, dayNumber, count }) => {
  console.log(`[EVENT] Activities reordered for trip ${tripId}, Day ${dayNumber} (${count} items)`);
});

tripEvents.on('invite:sent', ({ tripId, email, role }) => {
  console.log(`[EVENT] Invitation created for trip ${tripId} to ${email} with role: ${role}`);
});

tripEvents.on('invite:accepted', ({ tripId, user, role }) => {
  console.log(`[EVENT] Invitation accepted for trip ${tripId} by ${user.name} (${user.email}) as ${role}`);
});
