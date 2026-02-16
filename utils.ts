
import { Session } from "./types";

declare const XLSX: any;

export const exportSessionsToExcel = (sessions: Session[], query: string = "All Sessions") => {
  const data = sessions.map(s => ({
    Title: s.title,
    Date: s.date,
    Time: `${s.startTime} - ${s.endTime}`,
    Venue: s.venue,
    Speakers: s.speakers.map(sp => `${sp.name} (${sp.org})`).join(', '),
    Description: s.description,
    'Session Type': s.type,
    'Knowledge Partners': s.knowledgePartners.join(', ')
  }));

  const metadata = [
    ["Export Metadata"],
    ["Query", query],
    ["Export Date", new Date().toLocaleString()],
    ["Total Records", sessions.length],
    []
  ];

  const ws = XLSX.utils.json_to_sheet(data, { origin: "A6" });
  XLSX.utils.sheet_add_aoa(ws, metadata, { origin: "A1" });

  // Add bold headers manually if possible, or just generate workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Summit Sessions");

  const timestamp = new Date().getTime();
  const filename = `IndiaAI_Summit_${query.replace(/\s+/g, '_').slice(0, 20)}_${timestamp}.xlsx`;
  
  XLSX.writeFile(wb, filename);
};
