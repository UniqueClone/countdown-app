import React, { useState, useEffect } from "react";
import { showNotification } from "../ShowNotification";
import dayjs, { Dayjs } from "dayjs";

interface CountdownProps {
    onClick: () => void;
    targetDate: Dayjs;
}

interface TimeLeft {
    hours: number;
    minutes: number;
    seconds: number;
    milliseconds: number;
}

/**
 * Handle non-plural intervals, e.g. "hour" instead of "hours"
 * @param interval
 * @param value
 * @returns
 */
const handleNonPluralInterval = (interval: string, value: number): string => {
    return value === 1 ? interval.slice(0, -1) + " " : interval;
};

const Countdown: React.FC<CountdownProps> = ({ targetDate, onClick }) => {
    const calculateTimeLeft = (): TimeLeft => {
        const difference = dayjs(targetDate).diff(dayjs());
        let timeLeft: TimeLeft;

        if (difference > 0) {
            timeLeft = {
                // days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
                milliseconds: Math.floor(difference % 1000),
            };
        } else {
            timeLeft = {
                // days: 0,
                hours: 0,
                minutes: 0,
                seconds: 0,
                milliseconds: 0,
            };
        }

        return timeLeft;
    };

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());
    const [notificationSent, setNotificationSent] = useState(false);

    useEffect(() => {
        let timeout: ReturnType<typeof setTimeout>;

        // Schedule each update for the moment the remaining whole seconds
        // change, measured from the target time rather than the wall clock, so
        // the display doesn't carry the sub-second offset from when the
        // countdown started. The extra millisecond lands just past the
        // boundary, so the floored seconds have already changed.
        const tick = () => {
            setTimeLeft(calculateTimeLeft());
            const difference = dayjs(targetDate).diff(dayjs());
            if (difference > 0) {
                timeout = setTimeout(tick, (difference % 1000) + 1);
            }
        };

        const difference = dayjs(targetDate).diff(dayjs());
        if (difference > 0) {
            timeout = setTimeout(tick, (difference % 1000) + 1);
        }

        // Cleanup timeout on component unmount or effect re-run
        return () => {
            clearTimeout(timeout);
        };
    }, []);

    useEffect(() => {
        if (
            // timeLeft.days === 0 &&
            timeLeft.hours === 0 &&
            timeLeft.minutes === 0 &&
            timeLeft.seconds === 0 &&
            notificationSent === false
        ) {
            showNotification({
                title: "Time's up!",
                body: "The countdown has ended.",
            });
            setNotificationSent(true);
        }
    }, [timeLeft]);

    const timerComponents: JSX.Element[] = [];

    (Object.keys(timeLeft) as (keyof TimeLeft)[]).forEach((interval) => {
        if (!timeLeft[interval] && interval !== "seconds") {
            return;
        }

        if (interval === "milliseconds") {
            return;
        }

        timerComponents.push(
            <span key={interval} className="mx-1 text-lg font-semibold">
                {timeLeft[interval]}{" "}
                {handleNonPluralInterval(interval, timeLeft[interval])}
            </span>
        );
    });

    return (
        <div className="flex justify-center space-x-2">
            {timeLeft.hours > 0 ||
            timeLeft.minutes > 0 ||
            timeLeft.seconds > 0 ? (
                <button
                    autoFocus
                    aria-label="Stop the countdown"
                    className="bg-green-800 text-white p-6 rounded-lg shadow-lg min-w-[156px] w-[250px] max-w-[250px] h-[132px] flex-col items-center justify-center content-center animate-[pulse_4s_ease-in-out_infinite]"
                    onClick={onClick}
                    title="Click to stop the countdown"
                >
                    {timerComponents.map((component, index) => (
                        <div key={index}>{component}</div>
                    ))}
                </button>
            ) : (
                <button
                    aria-label="End the countdown"
                    autoFocus
                    className="bg-red-500 min-w-[120px] w-[250px] max-w-[250px] h-[132px] p-6 flex-col content-center font-semibold text-white rounded-lg shadow-lg"
                    onClick={onClick}
                    title="Click to end the countdown"
                >
                    <span className="text-lg font-semibold animate-[ping_1s_ease-in-out_infinite]">
                        Time's up!
                    </span>
                </button>
            )}
        </div>
    );
};

export default Countdown;
