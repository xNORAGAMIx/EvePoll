import { useState } from "react";
import stars from "../../assets/spark.svg";
import eyeIcon from "../../assets/eye.svg";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";

let apiUrl =
  import.meta.env.VITE_NODE_ENV === "production"
    ? import.meta.env.VITE_API_BASE_URL
    : "http://localhost:3000";

const socket = io(apiUrl);

const TeacherLandingPage = () => {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState([{ id: 1, text: "", correct: null }]);
  const [timer, setTimer] = useState("60");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const username = sessionStorage.getItem("username");

  const handleQuestionChange = (e) => setQuestion(e.target.value);
  const handleTimerChange = (e) => setTimer(e.target.value);
  const handleOptionChange = (index, value) => {
    const updatedOptions = [...options];
    updatedOptions[index].text = value;
    setOptions(updatedOptions);
  };
  const handleCorrectToggle = (index, isCorrect) => {
    const updatedOptions = [...options];
    updatedOptions[index].correct = isCorrect;
    setOptions(updatedOptions);
  };
  const addOption = () =>
    setOptions([...options, { id: options.length + 1, text: "", correct: null }]);

  const validateForm = () => {
    if (!question.trim()) {
      setError("Question cannot be empty");
      return false;
    }
    if (options.length < 2) {
      setError("At least two options are required");
      return false;
    }
    if (options.some((opt) => opt.text.trim() === "")) {
      setError("All options must have text");
      return false;
    }
    if (!options.some((opt) => opt.correct === true)) {
      setError("At least one correct option must be selected");
      return false;
    }
    setError("");
    return true;
  };

  const askQuestion = () => {
    if (validateForm()) {
      const pollData = { question, options, timer, teacherUsername: username };
      socket.emit("createPoll", pollData);
      navigate("/teacher-poll");
    }
  };

  const handleViewPollHistory = () => navigate("/teacher-poll-history");

  return (
    <div className="mx-auto my-10 w-[85%]">
  {/* Top Intervue Poll Button */}
  <div className="flex justify-start mb-6">
    <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-white text-sm font-medium bg-[#7565D9]">
      <img src={stars} alt="" className="w-4 h-4" />
      Intervue Poll
    </div>
  </div>

  {/* Title and Description */}
  <h2 className="text-4xl font-bold mb-2">
    Let’s <span className="font-extrabold">Get Started</span>
  </h2>
  <p className="text-gray-500 max-w-2xl mb-10">
    you’ll have the ability to create and manage polls, ask questions, and monitor your
    students&apos; responses in real-time.
  </p>

  {error && <div className="text-red-600 mb-4">{error}</div>}

  {/* Enter Question */}
  <div className="mb-6">
    <div className="flex justify-between items-center mb-2">
      <label htmlFor="question" className="font-medium">
        Enter your question
      </label>
      <select
        className="border border-gray-300 rounded-md px-3 py-1 text-gray-700 text-sm"
        value={timer}
        onChange={handleTimerChange}
      >
        <option value="60">60 seconds</option>
        <option value="30">30 seconds</option>
        <option value="90">90 seconds</option>
      </select>
    </div>
    <textarea
      id="question"
      maxLength={100}
      placeholder="Type your question..."
      value={question}
      onChange={handleQuestionChange}
      className="w-full bg-gray-100 p-4 rounded-lg resize-none"
      rows={4}
    />
    <div className="text-right text-gray-400 text-sm">{question.length}/100</div>
  </div>

  {/* Options */}
  <div className="mb-6">
    <div className="flex justify-between font-medium mb-3">
      <span>Edit Options</span>
      <span>Is it Correct?</span>
    </div>

    {options.map((option, index) => (
      <div key={option.id} className="flex items-center gap-3 mb-3">
        <div className="flex items-center justify-center w-6 h-6 text-sm text-white rounded-full bg-[#7565D9]">
          {index + 1}
        </div>
        <input
          type="text"
          placeholder="Option text..."
          value={option.text}
          onChange={(e) => handleOptionChange(index, e.target.value)}
          className="flex-1 p-2 bg-gray-100 rounded-md"
        />
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-1 text-sm">
            <input
              type="radio"
              name={`correct-${index}`}
              checked={option.correct === true}
              onChange={() => handleCorrectToggle(index, true)}
              className="accent-purple-600"
            />
            Yes
          </label>
          <label className="flex items-center gap-1 text-sm">
            <input
              type="radio"
              name={`correct-${index}`}
              checked={option.correct === false}
              onChange={() => handleCorrectToggle(index, false)}
              className="accent-purple-600"
            />
            No
          </label>
        </div>
      </div>
    ))}

    <button
      className="px-4 py-1 border border-[#7565D9] text-[#7565D9] rounded-md text-sm font-medium hover:bg-purple-50"
      onClick={addOption}
    >
      + Add More option
    </button>
  </div>

  {/* Bottom Ask Question Button */}
  <div className="flex justify-end border-t border-gray-200 pt-4">
    <button
      className="appearance-none focus:outline-none rounded-full bg-gradient-to-r from-[#A881D9] to-[#6559D1] hover:opacity-90 transition-opacity text-white px-8 py-2 text-sm font-semibold"
      onClick={askQuestion}
    >
      Ask Question
    </button>
  </div>
</div>

  );
};

export default TeacherLandingPage;
