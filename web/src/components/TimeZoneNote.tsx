import { formatTimeZone } from "../format.ts";

const BOOKING_TIME_ZONE = "Europe/Moscow";

export function TimeZoneNote() {
  return <p className="time-zone">Часовой пояс: {formatTimeZone(BOOKING_TIME_ZONE)}</p>;
}
