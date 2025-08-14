import React, { useState, useEffect } from "react";
import io from "socket.io-client";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import backIcon from "../../assets/back.svg";

let apiUrl =
  import.meta.env.VITE_NODE_ENV === "production"
    ? import.meta.env.VITE_API_BASE_URL
    : "http://localhost:3000";

const socket = io(apiUrl);

const PollHistoryPage = () => {
  const [polls, setPolls] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const getPolls = async () => {
      const username = sessionStorage.getItem("username");

      try {
        const response = await axios.get(`${apiUrl}/polls/${username}`);
        setPolls(response.data.data);
      } catch (error) {
        console.error("Error fetching polls:", error);
      }
    };

    getPolls();
  }, []);

  const calculatePercentage = (count, totalVotes) => {
    if (totalVotes === 0) return 0;
    return (count / totalVotes) * 100;
  };

  const handleBack = () => {
    navigate("/teacher-home-page");
  };

  let questionCount = 0;

  return (
    <div className="mt-5 w-1/2 mx-auto">
      {/* Back Button + Header */}
      <div className="mb-4 text-left flex items-center gap-2">
        <img
          src={backIcon}
          alt="Back"
          width="25"
          className="cursor-pointer"
          onClick={handleBack}
        />
        <span>
          View <b>Poll History</b>
        </span>
      </div>

      {polls.length > 0 ? (
        polls.map((poll) => {
          const totalVotes = poll.options.reduce(
            (sum, option) => sum + option.votes,
            0
          );

          return (
            <div key={poll._id}>
              {/* Question Number */}
              <div className="pb-3 font-semibold">{`Question ${++questionCount}`}</div>

              {/* Card */}
              <div className="border border-[#CFC3FF] rounded-lg overflow-hidden mb-6">
                {/* Question Text */}
                <h6
                  className="text-white py-2 px-4 font-medium"
                  style={{
                    background:
                      "linear-gradient(90deg, #3C3C3C 0%, #6E6E6E 100%)",
                    borderTopLeftRadius: "6px",
                    borderTopRightRadius: "6px",
                  }}
                >
                  {poll.question}?
                </h6>

                {/* Options List */}
                <div className="p-4 bg-white">
                  {poll.options.map((option, index) => (
                    <div
                      key={option._id}
                      className="relative flex items-center gap-3 mb-3 border border-[#CFC3FF] rounded-lg overflow-hidden"
                      style={{ minHeight: "40px" }}
                    >
                      {/* Number Circle */}
                      <div className="flex items-center justify-center w-6 h-6 ml-2 rounded-full bg-[#6D5DD3] text-white text-xs font-bold">
                        {index + 1}
                      </div>

                      {/* Option Text + Percentage */}
                      <div className="flex-1 flex justify-between items-center pr-3 z-10">
                        <span className="text-sm font-medium">
                          {option.text}
                        </span>
                        <span className="text-sm font-medium">
                          {Math.round(
                            calculatePercentage(option.votes, totalVotes)
                          )}
                          %
                        </span>
                      </div>

                      {/* Progress Bar (behind content) */}
                      <div
                        className="absolute top-0 left-0 h-full bg-[#7662DB]"
                        style={{
                          width: `${calculatePercentage(
                            option.votes,
                            totalVotes
                          )}%`,
                        }}
                      ></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })
      ) : (
        <div className="text-gray-500">Polls not found</div>
      )}
    </div>
  );
};

export default PollHistoryPage;
