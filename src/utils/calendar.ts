import type { SavedListing } from '../types/listings';

/**
 * Generate an ICS calendar file for a viewing appointment
 */
export function generateCalendarEvent(listing: SavedListing): string {
    if (!listing.viewingDetails?.dateTime) {
        throw new Error('No viewing details available');
    }

    const startDate = new Date(listing.viewingDetails.dateTime);
    // Viewing appointment lasts 1 hour by default
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);

    // Format date to ICS format (YYYYMMDDTHHmmss)
    const formatICSDate = (date: Date): string => {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    // Build event title
    const title = `Oglądanie: ${listing.data.title || listing.data.address || 'Mieszkanie'}`;

    // Build location
    const location = listing.data.address || '';

    // Build description
    const descriptionParts: string[] = [];

    descriptionParts.push(`Cena: ${new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN', maximumFractionDigits: 0 }).format(listing.data.price)}`);

    if (listing.data.area) {
        descriptionParts.push(`Powierzchnia: ${listing.data.area} m²`);
    }
    if (listing.data.rooms) {
        descriptionParts.push(`Pokoje: ${listing.data.rooms}`);
    }

    if (listing.viewingDetails.agentName || listing.viewingDetails.agentPhone) {
        descriptionParts.push('');
        descriptionParts.push('--- Kontakt ---');
        if (listing.viewingDetails.agentName) {
            descriptionParts.push(`Agent: ${listing.viewingDetails.agentName}`);
        }
        if (listing.viewingDetails.agentPhone) {
            descriptionParts.push(`Tel: ${listing.viewingDetails.agentPhone}`);
        }
    }

    if (listing.data.url) {
        descriptionParts.push('');
        descriptionParts.push(`Link: ${listing.data.url}`);
    }

    if (listing.notes) {
        descriptionParts.push('');
        descriptionParts.push('--- Notatki ---');
        descriptionParts.push(listing.notes);
    }

    const description = descriptionParts.join('\\n');

    // Generate unique ID
    const uid = `viewing-${listing.id}-${Date.now()}@mortgage-calc`;

    // Build ICS content
    const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Mortgage Calculator//Viewing Appointment//PL',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${formatICSDate(new Date())}`,
        `DTSTART:${formatICSDate(startDate)}`,
        `DTEND:${formatICSDate(endDate)}`,
        `SUMMARY:${escapeICS(title)}`,
        `LOCATION:${escapeICS(location)}`,
        `DESCRIPTION:${description}`,
        'STATUS:CONFIRMED',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'DESCRIPTION:Przypomnienie o oglądaniu mieszkania',
        'TRIGGER:-PT1H',
        'END:VALARM',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'DESCRIPTION:Oglądanie mieszkania za 15 minut',
        'TRIGGER:-PT15M',
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR'
    ].join('\r\n');

    return icsContent;
}

/**
 * Escape special characters for ICS format
 */
function escapeICS(text: string): string {
    return text
        .replace(/\\/g, '\\\\')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,')
        .replace(/\n/g, '\\n');
}

/**
 * Download the calendar event as an .ics file
 */
export function downloadCalendarEvent(listing: SavedListing): void {
    const icsContent = generateCalendarEvent(listing);

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;

    // Generate filename
    const dateStr = new Date(listing.viewingDetails!.dateTime).toISOString().split('T')[0];
    const titleSlug = (listing.data.title || listing.data.address || 'mieszkanie')
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .slice(0, 30);
    link.download = `ogladanie-${titleSlug}-${dateStr}.ics`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}
