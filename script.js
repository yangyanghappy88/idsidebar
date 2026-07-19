/* constants */

const API =
    "https://api.chess.com/pub/club/the-super-chess-players-hq/members";

const GOALS = [10, 50, 100];

/* elements */

const currentTime =
    document.getElementById("currentTime");

const memberCount =
    document.getElementById("memberCount");

const newestMember =
    document.getElementById("newestMember");

const latestJoin =
    document.getElementById("latestJoin");

const phase1Bar =
    document.getElementById("phase1Bar");

const phase2Bar =
    document.getElementById("phase2Bar");

const phase3Bar =
    document.getElementById("phase3Bar");

const phase1Status =
    document.getElementById("phase1Status");

const phase2Status =
    document.getElementById("phase2Status");

const phase3Status =
    document.getElementById("phase3Status");

/* clock */

function updateClock() {

    currentTime.textContent =
        new Date().toLocaleString(
            undefined,
            {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            }
        );

}

updateClock();

setInterval(updateClock, 1000);

/* api */

async function getMembers() {

    const response = await fetch(API, {
        headers: {
            "User-Agent": "super-chess-hq"
        }
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    const data =
        await response.json();

    const members = [

        ...data.weekly,
        ...data.monthly,
        ...data.all_time

    ];

    return [
        ...new Map(
            members.map(
                member => [member.username, member]
            )
        ).values()
    ];

}

/* helpers */

function formatDate(timestamp) {

    return new Date(
        timestamp * 1000
    ).toLocaleString();

}

/* profile */

async function getProfile(username) {

    const response = await fetch(
        `https://api.chess.com/pub/player/${username}`
    );

    if (!response.ok) {

        throw new Error(
            `Unable to load ${username}`
        );

    }

    return await response.json();

}

async function loadNewestProfiles(members) {

    const profiles = await Promise.all(

    members.map(async member => {

        try {

            const profile =
                await getProfile(member.username);

            return {
                member,
                profile
            };

        }

        catch {

            return {
                member,
                profile: null
            };

        }

    })

);

    for (const { member, profile } of profiles) {

    const card =
        document.createElement("div");

    card.className = "member-row";

    if (profile) {

        const avatar =
            profile.avatar ??
            "https://images.chesscomfiles.com/uploads/v1/images_users/tiny_mce/PedroPinhata/php8ju0tO.png";

        const title =
            profile.title
                ? `👑 ${profile.title}`
                : "♟️ Member";

        const verified =
            profile.verified
                ? " ✔️"
                : "";

        card.innerHTML = `
            <div class="member-card">

                <img
                    class="member-avatar"
                    src="${avatar}"
                    alt="${member.username}"
                >

                <div class="member-info">

                    <div class="member-name">
                        ${member.username}${verified}
                    </div>

                    <div class="member-title">
                        ${title}
                    </div>

                    <div class="member-date">
                        Joined ${formatDate(member.joined)}
                    </div>

                </div>

            </div>
        `;

    }

    else {

        card.innerHTML = `
            <strong>${member.username}</strong>
            <br>
            <small>
                Joined ${formatDate(member.joined)}
            </small>
        `;

    }

    container.appendChild(card);

}

}

function updateGoal(bar, status, current, target) {

    const percent =
        Math.min(
            current / target * 100,
            100
        );

    bar.style.width =
        `${percent}%`;

    if (current >= target) {

        status.textContent =
            "SECURED";

    }

    else {

        status.textContent =
            `${current} / ${target}`;

    }

}

/* ui */

async function loadClubData() {

    try {

        const response = await fetch(API, {
            headers: {
                "User-Agent": "super-chess-hq"
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        const weekly = data.weekly;
        const monthly = data.monthly;

        const members = [

            ...weekly,
            ...monthly,
            ...data.all_time

        ];

        const unique = [

            ...new Map(
                members.map(
                    member => [
                        member.username,
                        member
                    ]
                )
            ).values()

        ];

        unique.sort(
            (a, b) => b.joined - a.joined
        );

        /* api */

        memberCount.textContent =
            unique.length;

        weeklyCount.textContent =
            weekly.length;

        monthlyCount.textContent =
            monthly.length;

        latestJoin.textContent =
            formatDate(unique[0].joined);

        lastUpdated.textContent =
            new Date().toLocaleString();

        /* newest members */

        const newestContainer =
    document.getElementById("newestMembers");

newestContainer.innerHTML = "";

await loadNewestProfiles(
    unique.slice(0, 5)
);

        /* progress */

        updateGoal(
            phase1Bar,
            phase1Status,
            unique.length,
            GOALS[0]
        );

        updateGoal(
            phase2Bar,
            phase2Status,
            unique.length,
            GOALS[1]
        );

        updateGoal(
            phase3Bar,
            phase3Status,
            unique.length,
            GOALS[2]
        );

    }

    catch (error) {

        console.error(error);

        memberCount.textContent = "Offline";
        weeklyCount.textContent = "-";
        monthlyCount.textContent = "-";
        latestJoin.textContent = "-";
        lastUpdated.textContent = "Unavailable";

        document.getElementById(
            "newestMembers"
        ).textContent =
            "Unable to load members.";

    }

}

/* init */

loadClubData();

/* refresh every 5 minutes */

setInterval(
    loadClubData,
    300000
);