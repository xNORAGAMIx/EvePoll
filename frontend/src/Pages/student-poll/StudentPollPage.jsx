import { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import stopwatch from "../../assets/stopwatch.svg";
import ChatPopover from "../../components/chat/ChatPopover";
import { useNavigate } from "react-router-dom";
import stars from "../../assets/spark.svg";

let apiUrl =
  import.meta.env.VITE_NODE_ENV === "production"
    ? import.meta.env.VITE_API_BASE_URL
    : "http://localhost:3000";

const socket = io(apiUrl);

const StudentPollPage = () => {
  const [votes, setVotes] = useState({});
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState([]);
  const [pollId, setPollId] = useState("");
  const [kickedOut, setKickedOut] = useState(false);
  const timerRef = useRef(null);
  const navigate = useNavigate();

  const totalVotes = Object.values(votes).reduce((a, b) => a + b, 0);

  const handleOptionSelect = (option) => {
    setSelectedOption(option);
  };

  useEffect(() => {
    const username = sessionStorage.getItem("username");
    if (username) {
      socket.emit("joinChat", { username });
    } else {
      console.error("No username found in session storage!");
    }
  }, []);

  const handleSubmit = () => {
    if (selectedOption) {
      const username = sessionStorage.getItem("username");
      if (username) {
        socket.emit("submitAnswer", {
          username: username,
          option: selectedOption,
          pollId: pollId,
        });
        setSubmitted(true);
      } else {
        console.error("No username found in session storage!");
      }
    }
  };

  useEffect(() => {
    const handleKickedOut = () => {
      setKickedOut(true);
      sessionStorage.removeItem("username");
      socket.disconnect();
      navigate("/kicked-out");
    };

    socket.on("kickedOut", handleKickedOut);

    return () => {
      socket.off("kickedOut", handleKickedOut);
    };
  }, [navigate]);

  useEffect(() => {
    socket.on("pollCreated", (pollData) => {
      setPollQuestion(pollData.question);
      setPollOptions(pollData.options);
      setVotes({});
      setSubmitted(false);
      setSelectedOption(null);
      setTimeLeft(pollData.timer);
      setPollId(pollData._id);
    });

    socket.on("pollResults", (updatedVotes) => {
      setVotes(updatedVotes);
    });

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (timeLeft > 0 && !submitted) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      timerRef.current = setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            clearInterval(timerRef.current);
            setSubmitted(true);
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [timeLeft, submitted]);

  const calculatePercentage = (count) => {
    if (totalVotes === 0) return 0;
    return (count / totalVotes) * 100;
  };

  return (
    <>
      <ChatPopover />
      {kickedOut ? (
        <div>kicked</div>
      ) : (
        <>
          {pollQuestion === "" && timeLeft === 0 && (
            <div className="flex justify-center items-center h-screen w-3/4 mx-auto">
              <div className="text-center">
                <button className="mb-5 flex items-center gap-1 bg-purple-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                  <img src={stars} alt="" />
                  Intervue Poll
                </button>
                <div
                  className="spinner-border text-purple-700 mx-auto my-4"
                  role="status"
                >
                  <span className="sr-only">Loading...</span>
                </div>
                <h3 className="text-xl font-bold">
                  Wait for the teacher to ask questions..
                </h3>
              </div>
            </div>
          )}

          {pollQuestion !== "" && (
            <div className="mt-5 w-[420px] mx-auto">
              {/* Question Header */}
              <div className="flex items-center mb-3">
                <h5 className="m-0 font-semibold">Question 1</h5>
                <img
                  src={stopwatch}
                  width="16px"
                  alt="Stopwatch"
                  className="ml-2"
                />
                <span className="ml-1 text-red-500 font-medium">
                  {timeLeft < 10 ? `0${timeLeft}` : timeLeft}
                </span>
              </div>

              {/* Question Box */}
              <div className="border border-purple-300 rounded-lg overflow-hidden shadow-sm">
                {/* Question Title */}
                <h6
                  className="py-3 px-4 text-white font-semibold"
                  style={{
                    background:
                      "linear-gradient(90deg, #343434 0%, #6E6E6E 100%)",
                    borderTopLeftRadius: "6px",
                    borderTopRightRadius: "6px",
                  }}
                >
                  {pollQuestion}?
                </h6>

                {/* Options */}
                <div className="p-4 bg-white">
                  {pollOptions.map((option, index) => (
                    <div
                      key={option.id}
                      className={`flex items-center gap-3 rounded-md border transition-colors ${
                        selectedOption === option.text
                          ? "border-2 border-[#7565d9] bg-white"
                          : "border border-gray-300 bg-gray-100"
                      } ${
                        submitted || timeLeft === 0
                          ? "cursor-not-allowed"
                          : "cursor-pointer"
                      } mb-3 px-3 py-2`}
                      onClick={() => {
                        if (!submitted && timeLeft > 0) {
                          handleOptionSelect(option.text);
                        }
                      }}
                    >
                      {/* Number Circle */}
                      <div
                        className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                          selectedOption === option.text
                            ? "bg-[#7565d9] text-white"
                            : "bg-gray-300 text-gray-700"
                        }`}
                      >
                        {index + 1}
                      </div>

                      {/* Option Text + Percentage */}
                      <div className="flex-1 flex justify-between items-center">
                        <span className={`${submitted ? "font-medium" : ""}`}>
                          {option.text}
                        </span>
                        {submitted && (
                          <span className="text-sm">
                            {Math.round(
                              calculatePercentage(votes[option.text] || 0)
                            )}
                            %
                          </span>
                        )}
                      </div>

                      {/* Progress Bar */}
                      {submitted && (
                        <div className="absolute bottom-0 left-0 w-full h-1 bg-gray-200 rounded-b">
                          <div
                            className="h-1 rounded-b"
                            style={{
                              width: `${calculatePercentage(
                                votes[option.text] || 0
                              )}%`,
                              backgroundColor: "#7565d9",
                            }}
                          ></div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              {!submitted && selectedOption && timeLeft > 0 && (
                <div className="flex justify-center mt-5">
                  <button
                    type="submit"
                    className="px-8 py-2 rounded-full text-white font-medium bg-gradient-to-r from-[#8B7BFF] to-[#6D5DD3] hover:opacity-90 transition-opacity"
                    onClick={handleSubmit}
                  >
                    Submit
                  </button>
                </div>
              )}

              {submitted && (
                <div className="mt-5">
                  <h6 className="text-center text-gray-500">
                    Wait for the teacher to ask a new question...
                  </h6>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </>
  );
};

export default StudentPollPage;
