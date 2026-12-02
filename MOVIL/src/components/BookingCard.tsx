import {
  arrowForwardOutline,
  calendarOutline,
  timeOutline,
} from "ionicons/icons";
import { Link } from "react-router-dom";
import { dateLabel, endHour, spaces, type Booking } from "../demo";
import { Icon } from "./Icon";

export function BookingCard({ booking }: { booking: Booking }) {
  const space = spaces.find((s) => s.id === booking.spaceId)!;
  return (
    <Link to={`/reservas/${booking.id}`} className="booking-card">
      <div className="row">
        <span className={`badge ${booking.status.toLowerCase()}`}>
          {booking.status}
        </span>
        <small>{booking.id}</small>
      </div>
      <h3>{space.name}</h3>
      <p>
        <Icon icon={calendarOutline} /> {dateLabel(booking.date)}
      </p>
      <p>
        <Icon icon={timeOutline} /> {booking.hour} –{" "}
        {endHour(booking.hour, booking.duration)}
      </p>
      <div className="row booking-bottom">
        <span>Ver reservación</span>
        <Icon icon={arrowForwardOutline} />
      </div>
    </Link>
  );
}
