import { useEffect, useState } from "react";
import API_URL from "../api";

function Events() {
  const [eventType, setEventType] = useState("Birthday Party");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState("");
  const [requirements, setRequirements] = useState("");
  const [events, setEvents] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadEvents() {
    try {
      const response = await fetch(API_URL + "/event/mine", {
        credentials: "include",
      });
      if (response.ok) {
        setEvents(await response.json());
      }
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await fetch(API_URL + "/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          event_type: eventType,
          event_date: date,
          event_time: time,
          guests: Number(guests),
          requirements: requirements,
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.message);
        return;
      }

      setMessage("Event booked! The restaurant will confirm it soon.");
      setDate("");
      setTime("");
      setGuests("");
      setRequirements("");
      loadEvents();
    } catch (err) {
      setError("Cannot reach the server");
    }
  }

  return (
    <div className="page">
      <h1>Book an Event</h1>

      <form onSubmit={onSubmit}>
        {/* <select
          value={eventType}
          onChange={(e) => setEventType(e.target.value)}
        >
          <option>Birthday Party</option>
          <option>Corporate Gathering</option>
        </select> */}
        <input
          type="text"
          value={eventType}
          onChange={(e) => setEventType(e.target.value)}
        />
        <br />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
        <br />
        <input
          type="number"
          min="1"
          placeholder="Number of guests"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
        />
        <br />
        <textarea
          placeholder="Additional requirements"
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
        />
        <br />
        <button type="submit">Book Event</button>
      </form>

      <p>{message}</p>
      <p className="error_message">{error}</p>

      <h2>My Events</h2>
      {events.map((item) => (
        <div key={item.id} className="menu-card">
          <div className="menu-info">
            <h3>{item.event_type}</h3>
            <p>
              {item.event_date} at {item.event_time.slice(0, 5)} - {item.guests}{" "}
              guests
            </p>
            <p>Requirements: {item.requirements || "None"}</p>
            <p>Status: {item.status}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default Events;
