import { useState } from "react";
import { chatData } from "../data";

function ChatBot() {
  const [input, setInput] = useState("");
  const [reply, setReply] = useState("");
  const [open, setOpen] = useState(false);

  function onSubmit(e) {
    e.preventDefault();

    const found = chatData.find((item) =>
      input.toLocaleLowerCase().includes(item.keyword),
    );

    if (found) {
      setReply(found.answer);
    } else {
      setReply("Sorry, Please try something else...");
    }

    setInput("");
  }

  return (
    <div className="chatbot">
      {open && (
        <div className="chat-window card shadow">
          <h3>Ask us</h3>
          <form onSubmit={onSubmit}>
            <input
              className="form-control"
              placeholder="Ask anything.."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="btn btn-primary" type="submit">
              Send
            </button>
          </form>
          <p>{reply}</p>
        </div>
      )}
      <button
        className="chat-toggle btn btn-primary"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close chat" : "Chat with us"}
      </button>
    </div>
  );
}

export default ChatBot;
