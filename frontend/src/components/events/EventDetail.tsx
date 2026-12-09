import { Link } from "react-router-dom";
import type { CampusEvent } from "../../types/campus-event";
import { apiToInput, formatDate } from "../../utils/format-date";

interface EventDetailProps {
  event: CampusEvent;
  canEdit: boolean; // giriş yapan kullanıcı sahibi mi?
}

// Sadece çizer: veriyi sayfa getirir
function EventDetail({ event, canEdit }: EventDetailProps) {
  return (
    <article className="detay">
      <div>
        <h3>Açıklama</h3>
        <p>{event.description}</p>
        <p className="butonlar">
          <Link className="buton" to="/events">← Listeye dön</Link>
          {canEdit && (
            <Link className="buton" to={`/admin/${event._id}/edit`}>Bu etkinliği güncelle</Link>
          )}
        </p>
      </div>

      <div className="kunye-kutu">
        <h3>Etkinlik Künyesi</h3>
        <dl className="kunye">
          <dt>Tarih</dt>
          <dd>
            <time dateTime={`${apiToInput(event.date)}T${event.time}`}>
              {formatDate(event.date)}, {event.time}
            </time>
          </dd>
          <dt>Yer</dt>
          <dd>{event.location}</dd>
          <dt>Kategori</dt>
          <dd>{event.category}</dd>
          <dt>Kontenjan</dt>
          <dd>{event.capacity} kişi</dd>
        </dl>
      </div>
    </article>
  );
}

export default EventDetail;
