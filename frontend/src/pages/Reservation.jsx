import { useEffect, useState } from "react";
import API_URL from "../api";

function Reservation() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState("");
  const [type, setType] = useState("");
  const [reservations, setReservations] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadReservations() {
    try {
      const response = await fetch(API_URL + "/reservation/mine", {
        credentials: "include",
      });
      if (response.ok) {
        setReservations(await response.json());
      }
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadReservations();
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setMessage("");

    if (date == "" || time == "" || guests == "" || type == "") {
      setError("Please fill in all the fields");
      return;
    }
    if (Number(guests) < 1) {
      setError("Guests must be at least 1");
      return;
    }
    setError("");

    try {
      const response = await fetch(API_URL + "/reservation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          reservation_date: date,
          reservation_time: time,
          guests: Number(guests),
          type: type,
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.message);
        return;
      }

      setMessage("Reservation made! Your table is #" + result.table_number);
      setDate("");
      setTime("");
      setGuests("");
      setType("");
      loadReservations();
    } catch (err) {
      setError("Cannot reach the server");
    }
  }

  return (
    <div className="page">
      <h1>Reservation - Book a Table</h1>
      <form onSubmit={onSubmit}>
        Date :
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <br />
        Time :
        <select value={time} onChange={(e) => setTime(e.target.value)}>
          <option value="">Select a time</option>
          <option value="09:00">9:00 AM</option>
          <option value="10:00">10:00 AM</option>
          <option value="11:00">11:00 AM</option>
          <option value="12:00">12:00 PM</option>
          <option value="13:00">1:00 PM</option>
          <option value="14:00">2:00 PM</option>
          <option value="15:00">3:00 PM</option>
          <option value="16:00">4:00 PM</option>
          <option value="17:00">5:00 PM</option>
          <option value="18:00">6:00 PM</option>
          <option value="19:00">7:00 PM</option>
          <option value="20:00">8:00 PM</option>
          <option value="21:00">9:00 PM</option>
          <option value="22:00">10:00 PM</option>
          <option value="23:00">11:00 PM</option>
        </select>
        <br />
        Guests :
        <input
          type="number"
          placeholder="No. of Guests"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
        />
        <br />
        Type :
        <input
          type="text"
          placeholder="Type of event"
          value={type}
          onChange={(e) => setType(e.target.value)}
        />
        <br />
        <button type="submit">Reserve</button>
      </form>

      <p>{message}</p>
      <p className="error_message">{error}</p>

      <h2>My Reservations</h2>
      {reservations.map((r) => (
        <div key={r.id} className="menu-card">
          <div className="menu-info">
            <p>
              {r.reservation_date.slice(0, 10)} -{" "}
              {r.reservation_time.slice(0, 5)}- {r.guests} guests - {r.type}
            </p>
            <p>Table #{r.table_number}</p>
            <p>Status : {r.status}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default Reservation;
