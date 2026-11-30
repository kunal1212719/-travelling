import PDFDocument from 'pdfkit';

/**
 * Generate Itinerary PDF and pipe to writable stream (Express response)
 * Demonstrates Node.js Streams, Buffers, and async flow.
 */
export const generateTripPdf = (trip, activities, packingItems, outputStream) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        margin: 50,
        size: 'A4',
        info: {
          Title: `${trip.title} - Itinerary`,
          Author: 'WanderPlan Travel Platform',
          Subject: `Travel Itinerary for ${trip.destination}`,
        },
      });

      // Handle stream errors
      doc.on('error', (err) => reject(err));
      outputStream.on('finish', () => resolve());
      outputStream.on('error', (err) => reject(err));

      // Pipe to output stream (demonstrating Node.js stream piping)
      doc.pipe(outputStream);

      // --- Brand Header ---
      doc
        .rect(0, 0, doc.page.width, 100)
        .fill('#0284c7'); // Ocean blue

      doc
        .fillColor('#ffffff')
        .fontSize(24)
        .font('Helvetica-Bold')
        .text(trip.title, 50, 30, { width: 500 });

      doc
        .fontSize(12)
        .font('Helvetica')
        .text(`Destination: ${trip.destination} | ${new Date(trip.startDate).toLocaleDateString()} - ${new Date(trip.endDate).toLocaleDateString()}`, 50, 65);

      doc.moveDown(3);
      doc.fillColor('#1e293b');

      // --- Trip Overview Box ---
      const startY = 120;
      doc
        .roundedRect(50, startY, doc.page.width - 100, 70, 8)
        .fillAndStroke('#f8fafc', '#cbd5e1');

      const totalSpent = activities.reduce((sum, a) => sum + (Number(a.cost) || 0), 0);
      const remaining = trip.budget > 0 ? trip.budget - totalSpent : null;

      doc
        .fillColor('#0f172a')
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('TRIP DETAILS & BUDGET', 65, startY + 12);

      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor('#475569')
        .text(`Duration: ${trip.durationDays} Days`, 65, startY + 30)
        .text(`Total Planned Budget: ${trip.currency} ${trip.budget?.toLocaleString() || 0}`, 200, startY + 30)
        .text(`Total Estimated Cost: ${trip.currency} ${totalSpent.toLocaleString()}`, 380, startY + 30)
        .text(`Remaining Balance: ${remaining !== null ? `${trip.currency} ${remaining.toLocaleString()}` : 'N/A'}`, 65, startY + 48)
        .text(`Activities Planned: ${activities.length}`, 200, startY + 48)
        .text(`Packing Items: ${packingItems.length} (${packingItems.filter(p => p.isPacked).length} packed)`, 380, startY + 48);

      let currentY = startY + 95;

      // --- Daily Itinerary Section ---
      doc
        .fontSize(16)
        .font('Helvetica-Bold')
        .fillColor('#0284c7')
        .text('Daily Itinerary', 50, currentY);

      currentY += 25;

      // Group activities by day
      const daysCount = trip.durationDays || 1;
      const activitiesByDay = {};
      for (let i = 1; i <= daysCount; i++) {
        activitiesByDay[i] = [];
      }
      activities.forEach((act) => {
        if (!activitiesByDay[act.dayNumber]) {
          activitiesByDay[act.dayNumber] = [];
        }
        activitiesByDay[act.dayNumber].push(act);
      });

      // Render each day
      for (let day = 1; day <= daysCount; day++) {
        const dayActs = activitiesByDay[day] || [];
        dayActs.sort((a, b) => (a.order || 0) - (b.order || 0));

        // Calculate specific date for this day
        const dayDate = new Date(trip.startDate);
        dayDate.setDate(dayDate.getDate() + (day - 1));

        // Check page overflow
        if (currentY > 700) {
          doc.addPage();
          currentY = 50;
        }

        // Day banner
        doc
          .roundedRect(50, currentY, doc.page.width - 100, 24, 4)
          .fill('#e0f2fe');

        doc
          .fillColor('#0369a1')
          .fontSize(11)
          .font('Helvetica-Bold')
          .text(`Day ${day} – ${dayDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}`, 60, currentY + 6);

        currentY += 32;

        if (dayActs.length === 0) {
          doc
            .fontSize(9)
            .font('Helvetica-Oblique')
            .fillColor('#94a3b8')
            .text('No activities scheduled for this day yet.', 65, currentY);
          currentY += 18;
        } else {
          dayActs.forEach((act, idx) => {
            if (currentY > 720) {
              doc.addPage();
              currentY = 50;
            }

            // Bullet marker
            doc
              .circle(60, currentY + 6, 3)
              .fill('#0284c7');

            // Activity title & category
            doc
              .fontSize(10)
              .font('Helvetica-Bold')
              .fillColor('#1e293b')
              .text(`${act.time ? `[${act.time}] ` : ''}${act.title}`, 75, currentY, { continued: true })
              .font('Helvetica')
              .fontSize(9)
              .fillColor('#64748b')
              .text(` (${act.category || 'Activity'}${act.cost ? ` • ${trip.currency} ${act.cost}` : ''})`);

            currentY += 14;

            if (act.location) {
              doc
                .fontSize(8.5)
                .font('Helvetica')
                .fillColor('#475569')
                .text(`Location: ${act.location}`, 75, currentY);
              currentY += 12;
            }

            if (act.notes) {
              doc
                .fontSize(8)
                .font('Helvetica-Oblique')
                .fillColor('#64748b')
                .text(`Note: ${act.notes}`, 75, currentY, { width: 440 });
              currentY += 14;
            }

            currentY += 6;
          });
        }
        currentY += 10;
      }

      // --- Packing List Section ---
      if (currentY > 650) {
        doc.addPage();
        currentY = 50;
      }

      doc
        .fontSize(14)
        .font('Helvetica-Bold')
        .fillColor('#0284c7')
        .text('Packing Checklist', 50, currentY);

      currentY += 20;

      if (packingItems.length === 0) {
        doc
          .fontSize(9)
          .font('Helvetica-Oblique')
          .fillColor('#94a3b8')
          .text('Packing list is empty.', 50, currentY);
        currentY += 20;
      } else {
        const colWidth = (doc.page.width - 120) / 2;
        let col = 0;
        let rowY = currentY;

        packingItems.forEach((item, i) => {
          if (rowY > 740) {
            doc.addPage();
            rowY = 50;
            col = 0;
          }

          const itemX = 50 + col * (colWidth + 20);
          const statusBox = item.isPacked ? '[X]' : '[  ]';

          doc
            .fontSize(9)
            .font(item.isPacked ? 'Helvetica-Bold' : 'Helvetica')
            .fillColor(item.isPacked ? '#059669' : '#334155')
            .text(`${statusBox} ${item.label}`, itemX, rowY, { width: colWidth });

          if (col === 1) {
            col = 0;
            rowY += 16;
          } else {
            col = 1;
          }
        });
      }

      // Footer
      const pages = doc.bufferedPageRange();
      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};
