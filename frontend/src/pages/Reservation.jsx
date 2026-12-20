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

  const [editID, setEditID] = useState("");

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

  function clearForm() {
    setDate("");
    setTime("");
    setGuests("");
    setType("");
    setEditID("");
  }

  function startEdit(r) {
    setEditID(r.id);
    setDate(r.reservation_date.slice(0, 10));
    setTime(r.reservation_time.slice(0, 5));
    setGuests(r.guests);
    setType(r.type);
    setMessage("");
    setError("");
  }

  async function send(method, path, body) {
    try {
      const response = await fetch(API_URL + path, {
        method: method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.message);
        return false;
      }
      setMessage("Reservation saved! Your table is #" + result.table_number);
      setError("");
      return true;
    } catch (err) {
      setError("Cannot reach the server");
      return false;
    }
  }

  async function cancelReservation(r) {
    if (!window.confirm("Cancel this reservation?")) return;

    const worked = await send("PUT", "/reservation/" + r.id + "/status", {
      status: "Cancelled",
    });

    if (worked) {
      setMessage("Reservation cancelled");
      clearForm();
      loadReservations();
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setMessage("");

    const newReservation = {
      reservation_date: date,
      reservation_time: time,
      guests: Number(guests),
      type: type,
    };

    let worked;
    if (editID) {
      worked = await send("PUT", "/reservation/" + editID, newReservation);
    } else {
      worked = await send("POST", "/reservation", newReservation);
    }

    if (worked) {
      clearForm();
      loadReservations();
    }
  }

  return (
    <div className="page container">
      <h1>Book a Table</h1>
      <form onSubmit={onSubmit}>
        <label>Date</label>
        <input
          className="form-control"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <label>Time</label>
        <select
          className="form-select"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        >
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
        <label>Guests</label>
        <input
          className="form-control"
          type="number"
          placeholder="No. of Guests"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
        />
        <label>Type</label>
        <input
          className="form-control"
          type="text"
          placeholder="Type of event"
          value={type}
          onChange={(e) => setType(e.target.value)}
        />
        <button className="btn btn-primary" type="submit">
          {editID ? "Save Changes" : "Reserve"}
        </button>
        {editID ? (
          <button
            className="btn btn-outline-primary btn-sm"
            onClick={clearForm}
          >
            Cancel
          </button>
        ) : (
          ""
        )}
      </form>

      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-danger">{error}</p>}

      <h2>My Reservations</h2>
      {reservations.map((r) => (
        <div key={r.id} className="menu-card card">
          <div className="menu-info card-body">
            <p>
              {r.reservation_date.slice(0, 10)} -{" "}
              {r.reservation_time.slice(0, 5)}- {r.guests} guests - {r.type}
            </p>
            <p>Table #{r.table_number}</p>
            <p className={"badge rounded-pill status " + r.status}>
              {r.status}
            </p>
            {r.status !== "Cancelled" ? (
              <>
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => startEdit(r)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-outline-danger btn-sm ms-2"
                  onClick={() => cancelReservation(r)}
                >
                  Cancel reservation
                </button>
              </>
            ) : (
              ""
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default Reservation;
