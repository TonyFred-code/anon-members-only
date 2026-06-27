function extractDateTimeObject(isoTimeStamp) {
  let [rawDate, rawTime] = isoTimeStamp.replace(/z/i, "").split("T");
  let [year, month, day] = rawDate.split("-");
  let [hour, minute, rawSecond] = rawTime.split(":");
  let [second, millisecond] = rawSecond.split(".");

  let dateObject = {
    year,
    month,
    day,
  };

  let timeObject = {
    hour,
    minute,
    second,
    millisecond,
  };
  return { dateObject, timeObject };
}

function getExactDateTime(rawTimeStamp) {
  return new Date(rawTimeStamp.toISOString()).toLocaleString();
}

function getRelativeDateFormat(rawTimeStamp) {
  const timeStamp = new Date(rawTimeStamp.toISOString()).toISOString();
  const relativeTimeStamp = new Date().toISOString();

  const timeStampDate = extractDateTimeObject(timeStamp);
  const relativeTimeStampDate = extractDateTimeObject(relativeTimeStamp);

  const yearDifference =
    Number(relativeTimeStampDate.dateObject.year) -
    Number(timeStampDate.dateObject.year);

  const monthDifference =
    Number(relativeTimeStampDate.dateObject.month) -
    Number(timeStampDate.dateObject.month);

  const dayDifference =
    Number(relativeTimeStampDate.dateObject.day) -
    Number(timeStampDate.dateObject.day);

  const weekDifference = Math.round(dayDifference / 7);

  const hourDifference =
    Number(relativeTimeStampDate.timeObject.hour) -
    Number(timeStampDate.timeObject.hour);

  const minuteDifference =
    Number(relativeTimeStampDate.timeObject.minute) -
    Number(timeStampDate.timeObject.minute);

  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  const yearFormat = rtf.format(yearDifference, "years");
  const monthFormat = rtf.format(monthDifference, "months");
  const weekFormat = rtf.format(weekDifference, "weeks");
  const dayFormat = rtf.format(dayDifference, "days");
  const hourFormat = rtf.format(hourDifference, "hours");
  const minutesFormat = rtf.format(minuteDifference, "minutes");

  if (yearDifference !== 0) {
    return yearFormat;
  }

  if (monthDifference !== 0) {
    return monthFormat;
  }

  if (weekDifference !== 0) {
    return weekFormat;
  }

  if (dayDifference !== 0) {
    return dayFormat;
  }

  if (hourDifference !== 0) {
    return hourFormat;
  }

  if (minuteDifference !== 0) {
    return minutesFormat;
  }

  return "Just now";
}

export { getRelativeDateFormat, getExactDateTime };
