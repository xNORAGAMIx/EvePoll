import { useState, useEffect } from "react";
import io from "socket.io-client";
import ChatPopover from "../../components/chat/ChatPopover";
import { useNavigate } from "react-router-dom";
import eyeIcon from "../../assets/eye.svg";

// Initialize socket once
let apiUrl =
  import.meta.env.VITE_NODE_ENV === "production"
    ? import.meta.env.VITE_API_BASE_URL
    : "http://localhost:3000";

const socket = io(apiUrl, { transports: ["websocket"] });

const TeacherPollPage = () => {
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState([]);
  const [votes, setVotes] = useState({});
  const [totalVotes, setTotalVotes] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    // When a new poll is created
    socket.on("pollCreated", (pollData) => {
      setPollQuestion(pollData.question);
      setPollOptions(pollData.options);
      setVotes({});
      setTotalVotes(0);
    });

    // When poll results are updated
    socket.on("pollResults", (updatedVotes) => {
      setVotes(updatedVotes);
      setTotalVotes(Object.values(updatedVotes).reduce((a, b) => a + b, 0));
    });

    return () => {
      socket.off("pollCreated");
      socket.off("pollResults");
    };
  }, []);

  const calculatePercentage = (count) => {
    if (totalVotes === 0) return 0;
    return (count / totalVotes) * 100;
  };

  const askNewQuestion = () => {
    navigate("/teacher-home-page");
  };

  const handleViewPollHistory = () => {
    navigate("/teacher-poll-history");
  };

  return (
    <>
      <div className="flex justify-end p-16">
        <div
          className="flex items-center gap-2 px-5 py-2 rounded-full text-white font-medium bg-gradient-to-r from-[#8B7BFF] to-[#6D5DD3] shadow-sm hover:opacity-90 transition-opacity"
          onClick={handleViewPollHistory}
        >
          <img src={eyeIcon} alt="" className="w-4 h-4" />
          View Poll history
        </div>
      </div>

      <div className="mx-auto mt-10 w-full max-w-xl">
        <h3 className="text-left mb-3 text-lg font-semibold">Question</h3>

        {pollQuestion ? (
          <>
            <div className="rounded-lg overflow-hidden border border-gray-200">
              {/* Header */}
              <div className="bg-gradient-to-r from-gray-700 to-gray-500 text-white px-4 py-3 font-medium">
                {pollQuestion}
              </div>

              {/* Options */}
              <div className="bg-white px-4 py-5 space-y-3">
                {pollOptions.map((option, index) => {
                  const percentage = calculatePercentage(
                    votes[option.text] || 0
                  );
                  return (
                    <div
                      key={option.id}
                      className="relative flex items-center border border-gray-200 rounded-lg overflow-hidden"
                    >
                      {/* Number Circle */}
                      <div className="flex items-center justify-center w-7 h-7 bg-[#7B61FF] text-white text-xs font-bold rounded-full m-2 z-10">
                        {index + 1}
                      </div>

                      {/* Progress Bar */}
                      <div className="flex-1 h-10 relative bg-gray-100 rounded-md overflow-hidden">
                        <div
                          className="absolute top-0 left-0 h-full bg-[#7B61FF]"
                          style={{ width: `${percentage}%` }}
                        ></div>

                        <div className="relative flex justify-between items-center px-3 text-sm font-medium h-full">
                          <span
                            className={
                              percentage > 15 ? "text-white" : "text-gray-800"
                            }
                          >
                            {option.text}
                          </span>
                          <span
                            className={
                              percentage > 15 ? "text-white" : "text-gray-800"
                            }
                          >
                            {percentage}%
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Ask New Question Button */}
            <div className="flex justify-center mt-8">
              <button
                className="px-6 py-2 rounded-full text-white font-medium bg-gradient-to-r from-[#8B7BFF] to-[#6D5DD3] hover:opacity-90 transition-opacity"
                onClick={askNewQuestion}
              >
                + Ask a new question
              </button>
            </div>
          </>
        ) : (
          <div className="text-gray-500 text-center">
            No active questions...
          </div>
        )}

        <ChatPopover />
      </div>
    </>
  );
};

export default TeacherPollPage;
