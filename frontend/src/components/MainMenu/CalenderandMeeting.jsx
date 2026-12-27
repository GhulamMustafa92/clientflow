import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Trash2, Clock } from "lucide-react";
import { crmRequest } from "../../api/crm";

const panel = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";
const field =
  "w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500";
const empty = { title: "", time: "10:00", person: "" };

// Local date ko YYYY-MM-DD banata hai (toISOString Pakistan mein din badal sakta hai)
const toKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const toMeeting = (meeting) => ({ ...meeting, id: meeting.id ?? meeting._id });

function CalenderandMeeting() {
  const [today] = useState(() => new Date());
  const [month, setMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selected, setSelected] = useState(toKey(today));
  const [form, setForm] = useState(empty);
  const [meetings, setMeetings] = useState([]);
  const [error, setError] = useState("");

  const y = month.getFullYear();
  const m = month.getMonth();
  const blanks = (month.getDay() + 6) % 7; // hafta Monday se shuru
  const days = new Date(y, m + 1, 0).getDate();
  const dayList = meetings
    .filter((x) => x.date === selected)
    .sort((a, b) => a.time.localeCompare(b.time));

  useEffect(() => {
    const controller = new AbortController();
    crmRequest("/api/meetings", { signal: controller.signal })
      .then((data) => setMeetings(data.map(toMeeting)))
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      });
    return () => controller.abort();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setError("");
    try {
      const saved = await crmRequest("/api/meetings", {
        method: "POST",
        body: JSON.stringify({ ...form, date: selected }),
      });
      setMeetings((prev) => [...prev, toMeeting(saved)]);
      setForm(empty);
    } catch (err) {
      setError(err.message || "Meeting save nahi ho saki");
    }
  };

  const remove = async (id) => {
    setError("");
    try {
      await crmRequest(`/api/meetings/${encodeURIComponent(id)}`, { method: "DELETE" });
      setMeetings((prev) => prev.filter((meeting) => meeting.id !== id));
    } catch (err) {
      setError(err.message || "Meeting delete nahi ho saki");
    }
  };

  const arrow = "rounded-lg border border-slate-200 p-2 hover:bg-slate-50";

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <div className={`${panel} xl:col-span-2`}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            {month.toLocaleString("en-US", { month: "long", year: "numeric" })}
          </h3>
          <div className="flex gap-2">
            <button
              onClick={() => setMonth(new Date(y, m - 1, 1))}
              aria-label="Previous month"
              className={arrow}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => {
                setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
                setSelected(toKey(today));
              }}
              className={`${arrow} px-3 text-sm`}
            >
              Today
            </button>
            <button
              onClick={() => setMonth(new Date(y, m + 1, 1))}
              aria-label="Next month"
              className={arrow}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-sm">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <span key={d} className="py-1 text-xs font-semibold text-slate-400">
              {d}
            </span>
          ))}
          {Array.from({ length: blanks }, (_, i) => (
            <span key={`b${i}`} />
          ))}
          {Array.from({ length: days }, (_, i) => {
            const key = toKey(new Date(y, m, i + 1));
            const count = meetings.filter((x) => x.date === key).length;
            return (
              <button
                key={key}
                onClick={() => setSelected(key)}
                className={`flex h-16 flex-col items-center justify-center rounded-xl border ${
                  selected === key
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : key === toKey(today)
                      ? "border-indigo-400 bg-indigo-50"
                      : "border-slate-100 hover:bg-slate-50"
                }`}
              >
                {i + 1}
                {count > 0 && (
                  <span className="mt-1 rounded-full bg-cyan-500 px-2 text-xs text-white">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className={panel}>
        <h3 className="mb-3 font-semibold">
          Meetings on {new Date(`${selected}T00:00`).toDateString()}
        </h3>
        <form onSubmit={add} className="mb-4 space-y-2">
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Meeting title"
            aria-label="Meeting title"
            className={field}
          />
          <input
            value={form.person}
            onChange={(e) => setForm({ ...form, person: e.target.value })}
            placeholder="Client name"
            aria-label="Client name"
            className={field}
          />
          <input
            required
            type="time"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            aria-label="Time"
            className={field}
          />
          <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-sm font-medium text-white">
            <Plus size={16} /> Add meeting
          </button>
        </form>

        {error && <p role="alert" className="mb-3 text-sm text-rose-600">{error}</p>}

        {dayList.map((x) => (
          <div
            key={x.id}
            className="flex items-center gap-3 border-t border-slate-100 py-3 text-sm"
          >
            <div className="min-w-0 flex-1">
              <p className="font-medium">{x.title}</p>
              <p className="flex items-center gap-1 text-slate-500">
                <Clock size={13} /> {x.time} {x.person && `with ${x.person}`}
              </p>
            </div>
            <button
              onClick={() => remove(x.id)}
              aria-label={`Delete ${x.title}`}
              className="p-2 text-slate-400 hover:text-rose-600"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        {!dayList.length && (
          <p className="text-sm text-slate-500">Is din koi meeting nahi.</p>
        )}
      </div>
    </div>
  );
}

export default CalenderandMeeting;
