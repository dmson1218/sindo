const vietnamDate = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit",
});

export function todayInVietnam(now = new Date()) {
    return vietnamDate.format(now);
}

export function weekday(date: string) {
    return new Date(date + "T00:00:00Z").getUTCDay();
}
