import { useState } from "react";
import {
  Card,
  CardHeader,
  CardPreview,
  CardFooter,
  Button,
  Badge,
  Select,
  Option,
  makeStyles,
  shorthands,
  tokens,
  mergeClasses,
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogTitle,
  DialogContent,
  DialogBody,
  DialogActions,
} from "@fluentui/react-components";
import {
  ChevronLeft20Regular,
  ChevronRight20Regular,
  Calendar20Regular,
  Clock20Regular,
  Video20Regular,
  Call20Regular,
  Location20Regular,
  Add20Regular,
  Dismiss20Regular,
} from "@fluentui/react-icons";

interface Interview {
  ID: string;
  InterviewTitle: string;
  InterviewType: string;
  ScheduledDateTime: string;
  Duration: number;
  Status: string;
  Location?: string;
  MeetingLink?: string;
  ApplicantName: string;
  JobRole: string;
  Notes?: string;
}

interface UserCalendarProps {
  interviews: Interview[];
}

type ViewMode = "day" | "week" | "month";

interface PositionedInterview extends Interview {
  column: number;
  totalColumns: number;
  top: number;
  height: number;
}

const useStyles = makeStyles({
  root: {
    display: "flex",
    flexDirection: "column",
    height: "800px",
  },
  calendarCard: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  cardHeader: {
    paddingBottom: tokens.spacingVerticalS,
  },
  cardTitle: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
  },
  controlsContainer: {
    padding: "0 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dateControls: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
  },
  dateHeader: {
    marginLeft: tokens.spacingHorizontalM,
    fontSize: tokens.fontSizeBase500,
    fontWeight: tokens.fontWeightSemibold,
  },
  viewSelect: {
    width: "128px",
  },
  dayView: {
    flex: 1,
  },
  dayGrid: {
    display: "grid",
    gridTemplateColumns: "80px 1fr",
    minHeight: "100%",
  },
  timeColumn: {
    borderRight: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorBrandBackground2Hover,
  },
  timeSlot: {
    height: "48px",
    borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
    paddingLeft: tokens.spacingHorizontalXS,
    paddingRight: tokens.spacingHorizontalXS,
    paddingTop: tokens.spacingVerticalXS,
    paddingBottom: tokens.spacingVerticalXS,
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorBrandBackground,
  },
  eventColumn: {
    position: "relative",
  },
  eventSlot: {
    height: "48px",
    borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
  },
  interviewEvent: {
    position: "absolute",
    borderRadius: tokens.borderRadiusMedium,
    padding: tokens.spacingHorizontalXS,
    cursor: "pointer",
    ":hover": {
      boxShadow: tokens.shadow64,
    },
    boxShadow: tokens.shadow8,
    transitionProperty: "box-shadow",
    transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
    overflow: "hidden",
  },
  weekView: {
    flex: 1,
  },
  weekGrid: {
    display: "grid",
    gridTemplateColumns: "80px repeat(7, 1fr)",
    minHeight: "100%",
  },
  dayHeader: {
    height: "48px",
    borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
    padding: tokens.spacingHorizontalXS,
    textAlign: "center",
    backgroundColor: tokens.colorBrandBackground2Hover,
  },
  todayHeader: {
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground2,
    fontWeight: tokens.fontWeightSemibold,
  },
  todayBadge: {
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundInverted,
    borderRadius: "50%",
    width: "24px",
    height: "24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: "auto",
    marginRight: "auto",
  },
  monthView: {
    flex: 1,
  },
  monthGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(7, 1fr)",
    borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
  },
  monthDayHeader: {
    padding: tokens.spacingHorizontalS,
    textAlign: "center",
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightMedium,
    color: tokens.colorBrandBackground,
    borderRight: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
    borderLeft: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
    borderTop: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorBrandBackground2Hover,
  },
  monthDay: {
    borderRight: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
    padding: tokens.spacingHorizontalXS,
    minHeight: "120px",
    position: "relative",
  },
  otherMonthDay: {
    color: tokens.colorNeutralForeground4,
  },
  dialogContent: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
  },
  detailRow: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    fontSize: tokens.fontSizeBase300,
  },
  detailIcon: {
    color: tokens.colorBrandBackground,
    flexShrink: 0,
  },
  badgeContainer: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
  },
  detailSection: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
  },
  notesSection: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
  },
  notesText: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
  },
});

export default function UserCalendar({
  interviews = [
    {
      ID: "1",
      InterviewTitle: "Technical Interview - Frontend Developer",
      InterviewType: "Video",
      ScheduledDateTime: "2025-06-27T10:00:00Z",
      Duration: 60,
      Status: "Scheduled",
      Location: undefined,
      MeetingLink: "https://teams.microsoft.com/l/meetup-join/...",
      ApplicantName: "John Smith",
      JobRole: "Frontend Developer",
      Notes: "Focus on React and JavaScript fundamentals",
    },
    {
      ID: "2",
      InterviewTitle: "HR Interview - Backend Developer",
      InterviewType: "In-Person",
      ScheduledDateTime: "2025-06-27T10:00:00Z",
      Duration: 45,
      Status: "Completed",
      Location: "Conference Room A",
      MeetingLink: undefined,
      ApplicantName: "Sarah Johnson",
      JobRole: "Backend Developer",
      Notes: "Cultural fit assessment",
    },
    {
      ID: "3",
      InterviewTitle: "Final Interview - Full Stack Developer",
      InterviewType: "Video",
      ScheduledDateTime: "2025-06-27T10:30:00Z",
      Duration: 90,
      Status: "Rescheduled",
      Location: undefined,
      MeetingLink: "https://zoom.us/j/...",
      ApplicantName: "Mike Chen",
      JobRole: "Full Stack Developer",
      Notes: "System design and architecture discussion",
    },
    {
      ID: "4",
      InterviewTitle: "Phone Screening - Data Analyst",
      InterviewType: "Phone",
      ScheduledDateTime: "2025-06-27T11:00:00Z",
      Duration: 30,
      Status: "Cancelled",
      Location: undefined,
      MeetingLink: null,
      ApplicantName: "Emily Davis",
      JobRole: "Data Analyst",
      Notes: "HR Screening",
    },
    {
      ID: "5",
      InterviewTitle: "Technical Interview - DevOps Engineer",
      InterviewType: "Video",
      ScheduledDateTime: "2025-06-27T15:00:00Z",
      Duration: 75,
      Status: "Scheduled",
      Location: undefined,
      MeetingLink: "https://meet.google.com/...",
      ApplicantName: "Alex Rodriguez",
      JobRole: "DevOps Engineer",
      Notes: "AWS and Kubernetes expertise evaluation",
    },
  ],
}: any) {
  const styles = useStyles();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>("day");
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(
    null
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const today = new Date();

  // Helper function to check if two time periods overlap
  const doIntervalsOverlap = (
    start1: Date,
    end1: Date,
    start2: Date,
    end2: Date
  ): boolean => {
    return start1 < end2 && start2 < end1;
  };

  // Function to calculate non-overlapping positions for interviews
  const calculateInterviewPositions = (
    interviews: Interview[]
  ): PositionedInterview[] => {
    const positioned: PositionedInterview[] = [];

    interviews.forEach((interview) => {
      const interviewDate = new Date(interview.ScheduledDateTime);
      const interviewEnd = new Date(
        interviewDate.getTime() + interview.Duration * 60000
      );
      const hour = interviewDate.getHours();
      const minute = interviewDate.getMinutes();
      const top = hour * 48 + (minute * 48) / 60;
      const height = Math.max((interview.Duration * 48) / 60, 32);

      // Find overlapping interviews
      const overlapping = positioned.filter((pos) => {
        const posStart = new Date(pos.ScheduledDateTime);
        const posEnd = new Date(posStart.getTime() + pos.Duration * 60000);
        return doIntervalsOverlap(
          interviewDate,
          interviewEnd,
          posStart,
          posEnd
        );
      });

      let column = 0;
      const usedColumns = new Set(overlapping.map((p) => p.column));

      // Find the first available column
      while (usedColumns.has(column)) {
        column++;
      }

      const totalColumns = Math.max(
        column + 1,
        ...overlapping.map((p) => p.totalColumns)
      );

      // Update total columns for overlapping interviews
      overlapping.forEach((pos) => {
        pos.totalColumns = totalColumns;
      });

      positioned.push({
        ...interview,
        column,
        totalColumns,
        top,
        height,
      });
    });

    return positioned;
  };

  const navigateDate = (direction: "prev" | "next") => {
    const newDate = new Date(currentDate);

    switch (viewMode) {
      case "day":
        newDate.setDate(newDate.getDate() + (direction === "next" ? 1 : -1));
        break;
      case "week":
        newDate.setDate(newDate.getDate() + (direction === "next" ? 7 : -7));
        break;
      case "month":
        newDate.setMonth(newDate.getMonth() + (direction === "next" ? 1 : -1));
        break;
    }

    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getDateRange = () => {
    const start = new Date(currentDate);
    const end = new Date(currentDate);

    switch (viewMode) {
      case "day":
        return { start, end };
      case "week":
        const dayOfWeek = start.getDay();
        start.setDate(start.getDate() - dayOfWeek);
        end.setDate(start.getDate() + 6);
        return { start, end };
      case "month":
        start.setDate(1);
        end.setMonth(end.getMonth() + 1, 0);
        return { start, end };
    }
  };

  const getInterviewsForDate = (date: Date) => {
    return interviews.filter((interview: any) => {
      const interviewDate = new Date(interview.ScheduledDateTime);
      return (
        interviewDate.getFullYear() === date.getFullYear() &&
        interviewDate.getMonth() === date.getMonth() &&
        interviewDate.getDate() === date.getDate()
      );
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "scheduled":
        return tokens.colorBrandBackground;
      case "completed":
        return tokens.colorPaletteGreenBackground3;
      case "cancelled":
        return tokens.colorPaletteRedBackground3;
      case "rescheduled":
        return tokens.colorPaletteYellowBackground3;
      default:
        return tokens.colorNeutralBackground3;
    }
  };

  const getInterviewIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "video":
        return <Video20Regular className={styles.detailIcon} />;
      case "phone":
        return <Call20Regular className={styles.detailIcon} />;
      case "in-person":
        return <Location20Regular className={styles.detailIcon} />;
      default:
        return <Calendar20Regular className={styles.detailIcon} />;
    }
  };

  const handleInterviewClick = (interview: Interview) => {
    setSelectedInterview(interview);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedInterview(null);
  };

  const formatDateHeader = () => {
    const { start, end } = getDateRange();

    switch (viewMode) {
      case "day":
        return currentDate.toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        });
      case "week":
        if (start.getMonth() === end.getMonth()) {
          return `${start.toLocaleDateString("en-US", {
            month: "long",
          })} ${start.getDate()} - ${end.getDate()}, ${start.getFullYear()}`;
        } else {
          return `${start.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })} - ${end.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}, ${start.getFullYear()}`;
        }
      case "month":
        return currentDate.toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
        });
    }
  };

  const renderDayView = () => {
    const dayInterviews = getInterviewsForDate(currentDate);
    const positionedInterviews = calculateInterviewPositions(dayInterviews);
    const hours = Array.from({ length: 24 }, (_, i) => i);

    return (
      <div className={styles.dayView}>
        <div className={styles.dayGrid}>
          {/* Time column */}
          <div className={styles.timeColumn}>
            {hours.map((hour) => (
              <div key={hour} className={styles.timeSlot}>
                {hour === 0
                  ? "12 AM"
                  : hour < 12
                  ? `${hour} AM`
                  : hour === 12
                  ? "12 PM"
                  : `${hour - 12} PM`}
              </div>
            ))}
          </div>

          {/* Events column */}
          <div className={styles.eventColumn}>
            {hours.map((hour) => (
              <div key={hour} className={styles.eventSlot} />
            ))}

            {/* Interview events */}
            {positionedInterviews.map((interview) => {
              const interviewDate = new Date(interview.ScheduledDateTime);
              const columnWidth = `${95 / interview.totalColumns}%`;
              const leftOffset = `${
                (interview.column * 95) / interview.totalColumns + 2
              }%`;

              return (
                <div
                  key={interview.ID}
                  className={styles.interviewEvent}
                  style={{
                    top: `${interview.top}px`,
                    height: `${interview.height}px`,
                    left: leftOffset,
                    width: columnWidth,
                    backgroundColor: `${getStatusColor(interview.Status)}`,
                    borderLeft: `4px solid ${getStatusColor(interview.Status)}`,
                  }}
                  onClick={() => handleInterviewClick(interview)}
                >
                  <div className="text-xs font-medium truncate">
                    {interview.InterviewTitle}
                  </div>
                  <div className="text-xs text-gray-600 truncate">
                    {interview.ApplicantName}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    {getInterviewIcon(interview.InterviewType)}
                    <span>
                      {interviewDate.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderWeekView = () => {
    const { start } = getDateRange();
    const weekDays = Array.from({ length: 7 }, (_, i) => {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      return day;
    });
    const hours = Array.from({ length: 24 }, (_, i) => i);

    return (
      <div className={styles.weekView}>
        <div className={styles.weekGrid}>
          {/* Time column */}
          <div className={styles.timeColumn}>
            <div className={styles.eventSlot} /> {/* Header spacer */}
            {hours.map((hour) => (
              <div key={hour} className={styles.timeSlot}>
                {hour === 0
                  ? "12 AM"
                  : hour < 12
                  ? `${hour} AM`
                  : hour === 12
                  ? "12 PM"
                  : `${hour - 12} PM`}
              </div>
            ))}
          </div>

          {/* Day columns */}
          {weekDays.map((day, dayIndex) => {
            const dayInterviews = getInterviewsForDate(day);
            const positionedInterviews = calculateInterviewPositions(
              dayInterviews
            );
            const isToday = day.toDateString() === today.toDateString();

            return (
              <div
                key={dayIndex}
                className="relative"
                style={{
                  borderRight: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
                }}
              >
                {/* Day header */}
                <div
                  className={mergeClasses(
                    styles.dayHeader,
                    isToday && styles.todayHeader
                  )}
                >
                  <div className="text-xs">
                    {day.toLocaleDateString("en-US", { weekday: "short" })}
                  </div>
                  <div className={isToday ? styles.todayBadge : "text-sm"}>
                    {day.getDate()}
                  </div>
                </div>

                {/* Hour grid */}
                {hours.map((hour) => (
                  <div key={hour} className={styles.eventSlot} />
                ))}

                {/* Interview events */}
                {positionedInterviews.map((interview) => {
                  const interviewDate = new Date(interview.ScheduledDateTime);
                  const top = 48 + interview.top; // 48px for header
                  const columnWidth = `${90 / interview.totalColumns}%`;
                  const leftOffset = `${
                    (interview.column * 90) / interview.totalColumns + 5
                  }%`;

                  return (
                    <div
                      key={interview.ID}
                      className={styles.interviewEvent}
                      style={{
                        top: `${top}px`,
                        height: `${Math.max(interview.height, 24)}px`,
                        left: leftOffset,
                        width: columnWidth,
                        backgroundColor: `${getStatusColor(
                          interview.Status
                        )}20`,
                        borderLeft: `3px solid ${getStatusColor(
                          interview.Status
                        )}`,
                      }}
                      onClick={() => handleInterviewClick(interview)}
                    >
                      <div className="text-xs font-medium truncate">
                        {interview.InterviewTitle}
                      </div>
                      <div className="text-xs text-gray-600 truncate">
                        {interview.ApplicantName}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderMonthView = () => {
    const { start } = getDateRange();
    const monthStart = new Date(start.getFullYear(), start.getMonth(), 1);
    const monthEnd = new Date(start.getFullYear(), start.getMonth() + 1, 0);

    // Get first day of the week for the month
    const startDate = new Date(monthStart);
    startDate.setDate(startDate.getDate() - monthStart.getDay());

    // Get last day of the week for the month
    const endDate = new Date(monthEnd);
    endDate.setDate(endDate.getDate() + (6 - monthEnd.getDay()));

    const weeks = [];
    const currentWeekStart = new Date(startDate);

    while (currentWeekStart <= endDate) {
      const week = [];
      for (let i = 0; i < 7; i++) {
        const day = new Date(currentWeekStart);
        day.setDate(currentWeekStart.getDate() + i);
        week.push(day);
      }
      weeks.push(week);
      currentWeekStart.setDate(currentWeekStart.getDate() + 7);
    }

    return (
      <div className={styles.monthView}>
        <div className={styles.monthGrid}>
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className={styles.monthDayHeader}>
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-rows-6 flex-1">
          {weeks.map((week, weekIndex) => (
            <div
              key={weekIndex}
              className="grid grid-cols-7"
              style={{
                borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
                borderLeft: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
              }}
            >
              {week.map((day, dayIndex) => {
                const dayInterviews = getInterviewsForDate(day);
                const isCurrentMonth =
                  day.getMonth() === currentDate.getMonth();
                const isToday = day.toDateString() === today.toDateString();

                // Group interviews by time to show overlapping ones side by side
                const interviewsByTime = new Map<string, Interview[]>();
                dayInterviews.forEach((interview: any) => {
                  const timeKey = new Date(
                    interview.ScheduledDateTime
                  ).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  });
                  if (!interviewsByTime.has(timeKey)) {
                    interviewsByTime.set(timeKey, []);
                  }
                  interviewsByTime.get(timeKey)!.push(interview);
                });

                return (
                  <div
                    key={dayIndex}
                    className={mergeClasses(
                      styles.monthDay,
                      !isCurrentMonth && styles.otherMonthDay
                    )}
                  >
                    <div
                      className={mergeClasses(
                        "text-sm mb-1",
                        isToday && styles.todayBadge
                      )}
                    >
                      {day.getDate()}
                    </div>

                    <div className="space-y-1">
                      {Array.from(interviewsByTime.entries())
                        .slice(0, 3)
                        .map(([timeKey, timeInterviews]) => {
                          if (timeInterviews.length === 1) {
                            const interview = timeInterviews[0];
                            return (
                              <div
                                key={interview.ID}
                                className="text-xs p-1 rounded cursor-pointer hover:shadow-sm transition-shadow truncate"
                                style={{
                                  backgroundColor: `${getStatusColor(
                                    interview.Status
                                  )}20`,
                                  borderLeft: `2px solid ${getStatusColor(
                                    interview.Status
                                  )}`,
                                }}
                                onClick={() => handleInterviewClick(interview)}
                              >
                                <div className="font-medium truncate">
                                  {timeKey} {interview.InterviewTitle}
                                </div>
                                <div className="text-gray-600 truncate">
                                  {interview.ApplicantName}
                                </div>
                              </div>
                            );
                          } else {
                            // Multiple interviews at the same time
                            return (
                              <div key={timeKey} className="space-y-0.5">
                                <div className="text-xs font-medium text-gray-700">
                                  {timeKey} ({timeInterviews.length} interviews)
                                </div>
                                {timeInterviews
                                  .slice(0, 2)
                                  .map((interview: any) => (
                                    <div
                                      key={interview.ID}
                                      className="text-xs p-1 ml-2 rounded cursor-pointer hover:shadow-sm transition-shadow truncate"
                                      style={{
                                        backgroundColor: `${getStatusColor(
                                          interview.Status
                                        )}15`,
                                        borderLeft: `2px solid ${getStatusColor(
                                          interview.Status
                                        )}`,
                                      }}
                                      onClick={() =>
                                        handleInterviewClick(interview)
                                      }
                                    >
                                      <div className="font-medium truncate">
                                        {interview.InterviewTitle}
                                      </div>
                                      <div className="text-gray-600 truncate">
                                        {interview.ApplicantName}
                                      </div>
                                    </div>
                                  ))}
                                {timeInterviews.length > 2 && (
                                  <div className="text-xs text-gray-500 ml-2">
                                    +{timeInterviews.length - 2} more
                                  </div>
                                )}
                              </div>
                            );
                          }
                        })}

                      {Array.from(interviewsByTime.entries()).length > 3 && (
                        <div className="text-xs text-gray-500 p-1">
                          +{Array.from(interviewsByTime.entries()).length - 3}{" "}
                          more time slots
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.root}>
      {/* Calendar Controls */}
      <div className={styles.controlsContainer}>
        <div className={styles.dateControls}>
          <Button
            appearance="outline"
            size="small"
            icon={<ChevronLeft20Regular />}
            onClick={() => navigateDate("prev")}
          />
          <Button
            appearance="outline"
            size="small"
            icon={<ChevronRight20Regular />}
            onClick={() => navigateDate("next")}
          />
          <Button appearance="outline" size="small" onClick={goToToday}>
            Today
          </Button>
          <div className={styles.dateHeader}>{formatDateHeader()}</div>
        </div>

        <Select
          value={viewMode}
          onChange={(_, data) => setViewMode(data.value as ViewMode)}
          className={styles.viewSelect}
        >
          <option value="day">Day</option>
          <option value="week">Week</option>
          <option value="month">Month</option>
        </Select>
      </div>

      <CardPreview className="p-4 overflow-auto">
        {viewMode === "day" && renderDayView()}
        {viewMode === "week" && renderWeekView()}
        {viewMode === "month" && renderMonthView()}
      </CardPreview>
      {/* Interview Details Dialog */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(event, data) => {
          setIsDialogOpen(data.open);
          if (!data.open) {
            setSelectedInterview(null);
          }
        }}
      >
        <DialogSurface>
          <DialogTitle>
            {selectedInterview?.InterviewTitle || "Interview Details"}
          </DialogTitle>
          <DialogContent className={styles.dialogContent}>
            {selectedInterview && (
              <>
                <div className={styles.badgeContainer}>
                  <Badge color="brand" shape="rounded">
                    {selectedInterview.Status}
                  </Badge>
                  <Badge appearance="outline" shape="rounded">
                    {selectedInterview.InterviewType}
                  </Badge>
                </div>

                <div className={styles.detailSection}>
                  <div className={styles.detailRow}>
                    <Clock20Regular className={styles.detailIcon} />
                    <span>
                      {new Date(
                        selectedInterview.ScheduledDateTime
                      ).toLocaleDateString()}{" "}
                      at{" "}
                      {new Date(
                        selectedInterview.ScheduledDateTime
                      ).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  <div className={styles.detailRow}>
                    <Clock20Regular className={styles.detailIcon} />
                    <span>{selectedInterview.Duration} minutes</span>
                  </div>

                  <div className={styles.detailRow}>
                    <span style={{ fontWeight: tokens.fontWeightSemibold }}>
                      Candidate:
                    </span>
                    <span>{selectedInterview.ApplicantName}</span>
                  </div>

                  <div className={styles.detailRow}>
                    <span style={{ fontWeight: tokens.fontWeightSemibold }}>
                      Role:
                    </span>
                    <span>{selectedInterview.JobRole}</span>
                  </div>

                  {selectedInterview.Location && (
                    <div className={styles.detailRow}>
                      <Location20Regular className={styles.detailIcon} />
                      <span>{selectedInterview.Location}</span>
                    </div>
                  )}

                  {selectedInterview.MeetingLink && (
                    <div className={styles.detailRow}>
                      <Video20Regular className={styles.detailIcon} />
                      <a
                        href={selectedInterview.MeetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          color: tokens.colorBrandForeground1,
                          textDecoration: "none",
                        }}
                      >
                        Join Meeting
                      </a>
                    </div>
                  )}

                  {selectedInterview.Notes && (
                    <div className={styles.notesSection}>
                      <span style={{ fontWeight: tokens.fontWeightSemibold }}>
                        Notes:
                      </span>
                      <p className={styles.notesText}>
                        {selectedInterview.Notes}
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </DialogContent>
          <DialogActions>
            <Button appearance="secondary" onClick={handleDialogClose}>
              Close
            </Button>
          </DialogActions>
        </DialogSurface>
      </Dialog>
    </div>
  );
}
