import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import { v4 as uuidv4 } from "uuid";
import { FaEdit } from "react-icons/fa";
import { AiFillDelete } from "react-icons/ai";
import { FaMicrophone } from "react-icons/fa6";
import * as chrono from "chrono-node";
import { categorizeLocal, categoryColors } from "./categorize";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { Line } from "react-chartjs-2";
import { motion, AnimatePresence } from "framer-motion";
import { ToastContainer, toast } from "react-toastify";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend
);

function App() {
  const [todo, setTodo] = useState("");
  const [todos, setTodos] = useState([]);
  const [showFinished, setshowFinished] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [streak, setStreak] = useState(() => {
    return JSON.parse(localStorage.getItem("streak")) || 0;
  });

  const [lastCompleteDate, setLastCompleteDate] = useState(() => {
    return localStorage.getItem("lastCompleteDate") || null;
  });

  const [badges, setBadges] = useState(() => {
    return JSON.parse(localStorage.getItem("badges")) || [];
  });

  const completedTasks = todos.filter((t) => t.isCompleted).length;
  const progress = todos.length > 0 ? (completedTasks / todos.length) * 100 : 0;

  useEffect(() => {
    if (todos.length > 0) {
      localStorage.setItem("todos", JSON.stringify(todos));
    }
  }, [todos]);

  useEffect(() => {
    let todoString = localStorage.getItem("todos");
    if (todoString) {
      let newTodos = JSON.parse(localStorage.getItem("todos"));
      setTodos(newTodos);
    }
  }, []);

  // Save changes automatically
  useEffect(() => {
    localStorage.setItem("streak", JSON.stringify(streak));
    localStorage.setItem("badges", JSON.stringify(badges));
    if (lastCompleteDate) {
      localStorage.setItem("lastCompleteDate", lastCompleteDate);
    }
  }, [streak, badges, lastCompleteDate]);

  useEffect(() => {
    const storedStreak = JSON.parse(localStorage.getItem("streak")) || 0;
    const storedDate = localStorage.getItem("lastCompleteDate") || null;
    const storedBadges = JSON.parse(localStorage.getItem("badges")) || [];

    if (storedStreak !== null) setStreak(storedStreak);
    if (storedDate) setLastCompleteDate(storedDate);
    if (storedBadges) setBadges(storedBadges);
  }, []);

  useEffect(() => {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    if (lastCompleteDate !== today && lastCompleteDate !== yesterday) {
      setStreak(0);
      localStorage.setItem("streak", 0);
    }
  }, [lastCompleteDate]);

  const saveToLs = () => {
    localStorage.setItem("todos", JSON.stringify(todos));
  };

  const toggleFinished = () => {
    setshowFinished(!showFinished);
  };

  const handleEdit = (e, id) => {
    let t = todos.filter((item) => {
      return item.id === id;
    });
    setTodo(t[0].todo);
    let newTodos = todos.filter((val) => {
      return val.id !== id;
    });
    setTodos(newTodos);
    saveToLs();
  };

  const handleDelete = (e, id) => {
    let conf = confirm("Are you surely want to delete this Todo?");
    if (conf) {
      toast("Task removed", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
      });
      let newTodos = todos.filter((val) => {
        return val.id !== id;
      });
      if (newTodos.length === 0) localStorage.removeItem("todos");
      else localStorage.setItem("todos", JSON.stringify(newTodos));
      setTodos(newTodos);
    }
  };

  const handleAdd = () => {
    if (!todo.trim()) {
      toast.warn("Please enter a valid Todo", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
      });
      return;
    }

    toast.success("Task added", {
      position: "top-right",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "dark",
    });

    const category = categorizeLocal(todo);
    const colorClass = categoryColors[category] || categoryColors["Personal"];

    // Detect date from input
    const results = chrono.parse(todo);
    let todoText = todo;
    let parsedDate = null;
    if (results.length > 0) {
      parsedDate = results[0].start.date();
      todoText = todo.replace(results[0].text, "").trim();
    }

    setTodos([
      ...todos,
      {
        id: uuidv4(),
        todo: todoText,
        dueDate: parsedDate || null,
        isCompleted: false,
        category,
        colorClass,
      },
    ]);

    setTodo("");
    saveToLs();
  };

  const handleChange = (e) => {
    setTodo(e.target.value);
  };

  const handleCheckbox = (e) => {
    let id = e.target.name;
    let newTodos = todos.map((val) => {
      if (val.id === id) {
        return {
          ...val,
          isCompleted: !val.isCompleted,
          completedAt: !val.isCompleted ? new Date().toISOString() : null,
        };
      }
      return val;
    });
    setTodos(newTodos);
    saveToLs();

    // If task completed today
    const today = new Date().toDateString();
    if (newTodos.find((t) => t.id === id && t.isCompleted)) {
      let newStreak;
      if (lastCompleteDate === today) {
        newStreak = streak;
      } else if (
        lastCompleteDate === new Date(Date.now() - 86400000).toDateString()
      ) {
        newStreak = streak + 1;
      } else {
        newStreak = 1;
      }
      setStreak(newStreak);
      setLastCompleteDate(today);

      if (newStreak === 5 && !badges.includes("Consistency Champ")) {
        setBadges([...badges, "Consistency Champ"]);
      }

      if (newStreak === 7 && !badges.includes("1 Week Warrior")) {
        setBadges([...badges, "1 Week Warrior"]);
      }

      if (newStreak === 10 && !badges.includes("Productivity Master")) {
        setBadges([...badges, "Productivity Master"]);
      }
      if (newStreak === 30 && !badges.includes("1 Month Master")) {
        setBadges([...badges, "1 Month Master"]);
      }
      if (newStreak === 100 && !badges.includes("Century Club")) {
        setBadges([...badges, "Century Club"]);
      }
    }
  };

  const handleVoiceInput = () => {
    const speechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!speechRecognition) {
      alert("Speech Recognition not supported in this browser");
      return;
    }

    const recognition = new speechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsRecording(true);
    recognition.start();

    recognition.onresult = (e) => {
      const speechResult = e.results[0][0].transcript;
      setTodo(speechResult);
      setIsRecording(false);
    };

    recognition.onerror = (e) => {
      console.error("Speech Recognition error :- ", e.error);
      alert("Voice input failed. Please try again");
      setIsRecording(false);
    };
  };

  const clearAllTodos = () => {
    if (todos.length === 0) {
      toast.error("No task to clear!", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
      });
    } else {
      let conf = confirm("Are you sure want to delete all your tasks?");
      if (conf) {
        toast.success("All tasks removed", {
          position: "top-right",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "dark",
        });
        setTodos([]);
        localStorage.removeItem("todos");
      }
    }
  };

  const getWeeklyData = () => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const counts = new Array(7).fill(0);

    todos.forEach((todo) => {
      if (todo.isCompleted && todo.completedAt) {
        const day = new Date(todo.completedAt).getDay();
        counts[day]++;
      }
    });

    return {
      labels: days,
      datasets: [
        {
          label: "Tasks Completed",
          data: counts,
          borderColor: "#8b5cf6", // vibrant violet line
          backgroundColor: "rgba(139, 92, 246, 0.25)", // violet fill under line
          pointBackgroundColor: "#f472b6", // pink points
          pointBorderColor: "#fff", // white outline around points
          pointHoverBackgroundColor: "#fff",
          pointHoverBorderColor: "#8b5cf6",
          fill: true,
          tension: 0.35,
        },
      ],
    };
  };

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
      <Navbar />
      <div className="md:container md:mx-auto mx-5 mt-8 md:mt-16">
        <h1 className="font-bold md:font-extrabold text-center text-lg md:text-4xl tracking-wide text-indigo-100 drop-shadow-lg">
          Save your Tasks at one place
        </h1>
        <div className="addTodo my-5">
          <div className="flex my-10">
            <input
              placeholder="Add your Task"
              onKeyDown={(e) => {
                if (e.key === "Enter" && todo.length > 3) handleAdd();
              }}
              onChange={handleChange}
              value={todo}
              type="text"
              className={`mx-1 bg-indigo-950/40 text-indigo-100 rounded-lg w-full py-1 md:py-2 px-4 border transition-all duration-300 shadow-inner focus:outline-none focus:ring-2 focus:ring-indigo-400 placeholder-indigo-300 ${
                isRecording
                  ? "border-red-500 animate-pulse"
                  : "border-indigo-500/50"
              }`}
            />
            <button
              onClick={handleAdd}
              disabled={todo.length <= 3}
              className="text-sm md:text-base mx-1 px-4 py-1 md:py-2 bg-indigo-500 hover:bg-indigo-400 active:bg-indigo-300 text-white font-semibold rounded-lg shadow-[0_0_15px_rgba(99,102,241,0.8)] transition-all duration-300 ease-in-out disabled:bg-indigo-800/40"
            >
              Save
            </button>
            <button
              onClick={handleVoiceInput}
              className={`px-4 py-1 md:py-2 text-white font-semibold rounded-lg shadow-[0_0_15px_rgba(99,102,241,0.8)] transition-all duration-300 ease-in-out ${
                isRecording
                  ? "bg-red-600 shadow-[0_0_25px_rgba(239,68,68,0.9)] animate-pulse"
                  : "bg-indigo-500 hover:bg-indigo-400"
              }`}
            >
              <FaMicrophone />
            </button>
          </div>
        </div>
        <label className="flex items-center cursor-pointer my-5 space-x-3">
          <span className="text-md font-bold md:font-extrabold text-indigo-100 drop-shadow-lg">
            Show Finished
          </span>

          <div className="relative">
            <input
              type="checkbox"
              id="toggle"
              className="sr-only"
              checked={showFinished}
              onChange={toggleFinished}
            />
            <div
              className={`block w-10 h-4 md:w-14 md:h-8 rounded-full transition-colors duration-300 shadow-inner ${
                showFinished ? "bg-indigo-500" : "bg-indigo-200/40"
              }`}
            ></div>
            <div
              className={`dot absolute left-0.5 top-0.5 md:left-1 md:top-1 h-3 w-3 md:w-6 md:h-6 rounded-full bg-white shadow-md transition-transform duration-300 ${
                showFinished ? "translate-x-6" : ""
              }`}
            ></div>
          </div>
        </label>

        <div className="h-[1px] bg-indigo-200/30 w-[90%] mx-auto my-3"></div>
        <div className="flex justify-between items-center my-4">
          <h2 className="text-sm md:text-2xl font-bold drop-shadow-lg text-indigo-100">
            Your Tasks
          </h2>

          <div className="text-center">
            <p className="font-bold text-sm md:text-lg text-indigo-100  drop-shadow-md">
              🔥 Streak: {streak} days
            </p>
            <div className="flex justify-center">
              {badges.map((b, i) => (
                <span
                  key={i}
                  className="bg-yellow-300 rounded-full text-sm font-semibold"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>

          <div className="w-15 md:w-23 drop-shadow-[0_0_10px_rgba(99,102,241,0.7)]">
            {" "}
            <CircularProgressbar
              value={progress}
              text={`${Math.round(progress)}%`}
              strokeWidth={12}
              styles={buildStyles({
                textColor: "#ffffff",
                pathColor: "#22d3ee",
                trailColor: "rgba(255,255,255,0.15)",
              })}
            />
          </div>
        </div>

        {/* Conditionally Render Chart */}
        {showChart && (
          <div className="mt-6 w-full max-w-3xl mx-auto overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key="weekly-chart"
                initial={{ opacity: 0, x: 20 }} // fade in + slight slide up
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }} // fade out + slide up
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="rounded-2xl shadow p-4"
              >
                 <div className="min-h-[500px]"> 
                <Line
                  data={getWeeklyData()}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: { labels: { color: "#4b5563" } },
                    },
                    scales: {
                      x: {
                        ticks: { color: "#4b5563" },
                        grid: { color: "#e5e7eb" },
                      },
                      y: {
                        ticks: { color: "#4b5563" },
                        grid: { color: "#e5e7eb" },
                      },
                    },
                  }}
                />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        <div className="todos">
          <AnimatePresence mode="wait">
            {!showChart && (
              <motion.div
                key="todos"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
              >
                {todos.length === 0 && (
                  <div className="flex justify-center items-center h-full min-h-[300px] font-semibold text-gray-300 animate-pulse text-2xl md:text-5xl">
                    No Task to display
                  </div>
                )}

                {todos.map((item) => {
                  return (
                    (showFinished || !item.isCompleted) && (
                      <div
                        key={item.id}
                        className="todo text-sm md:text-base flex justify-between items-center my-1.5 md:my-4 p-3 rounded-lg bg-indigo-900/40 border border-indigo-400/30 shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:shadow-[0_0_25px_rgba(99,102,241,0.6)] transition-all duration-300"
                      >
                        <div className="flex gap-5 items-center">
                          <input
                            onChange={handleCheckbox}
                            type="checkbox"
                            checked={item.isCompleted}
                            name={item.id}
                            id=""
                            className="w-5 h-5 accent-indigo-500 rounded-md focus:ring-2 focus:ring-indigo-300 cursor-pointer"
                          />
                          <div
                            className={`text-indigo-100 ${
                              item.isCompleted
                                ? "line-through opacity-60"
                                : "opacity-100"
                            }`}
                          >
                            {item.todo}
                            <span
                              className={`text-xs px-1 md:px-2 py-0.5 md:py-1 rounded mx-3  ${item.colorClass}`}
                            >
                              {item.category}
                            </span>

                            {item.dueDate && (
                              <span className="block text-xs text-indigo-300 mt-1">
                                Due: {new Date(item.dueDate).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="buttons flex h-full">
                          <button
                            onClick={(e) => {
                              handleEdit(e, item.id);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-500 p-2 py-1 text-sm font-bold text-white rounded-md mx-1 shadow-md hover:shadow-lg transition-all"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={(e) => {
                              handleDelete(e, item.id);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-500 p-2 py-1 text-sm font-bold text-white rounded-md mx-1 shadow-md hover:shadow-lg transition-all"
                          >
                            <AiFillDelete />
                          </button>
                        </div>
                      </div>
                    )
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="fixed bottom-4 md:bottom-8 right-4 md:right-8 flex flex-col justify-center items-center gap-2">
          <button
            onClick={clearAllTodos}
            className="px-4 md:px-6 py-2 md:py-3 bg-indigo-500 hover:bg-indigo-400 active:bg-indigo-300 text-white font-semibold rounded-xl shadow-[0_0_15px_rgba(99,102,241,0.8)] transition-all duration-300 ease-in-ou text-sm md:text-base"
          >
            Clear All Your Tasks
          </button>
        </div>
        <div className="fixed bottom-4 md:bottom-8 left-4 md:left-8">
          {/* Toggle Button */}
          <button
            className=" px-4 md:px-6 py-2 md:py-3 bg-purple-500 hover:bg-purple-400 active:bg-purple-300 text-white font-semibold rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.8)] transition-all duration-300 ease-in-out text-sm md:text-base"
            onClick={() => setShowChart(!showChart)}
          >
            {showChart ? "Hide Analytics" : "Show Analytics"}
          </button>
        </div>
      </div>
    </>
  );
}

export default App;
