// ========================================
// Berost Tube - app.js
// ========================================

// ---------- Supabase ----------

const SUPABASE_URL =
    "https://krmpxadhdqxsbwpeylrn.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_YdkoYg6ffbW9hzlgF3SAog_s49_gE4N";

const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );


// ---------- Settings ----------

const UPLOAD_PASSWORD = "berost91";

let currentType = "short";
let allVideos = [];


// ---------- Elements ----------

const videoGrid =
    document.getElementById("videoGrid");

const loading =
    document.getElementById("loading");

const sectionTitle =
    document.getElementById("sectionTitle");

const searchInput =
    document.getElementById("searchInput");

const playerModal =
    document.getElementById("playerModal");

const uploadModal =
    document.getElementById("uploadModal");

const player =
    document.getElementById("player");


// ========================================
// Load Videos
// ========================================

async function loadVideos() {

    loading.style.display = "block";

    videoGrid.innerHTML = "";

    const { data, error } =
        await supabaseClient
            .from("videos")
            .select("*")
            .order("created_at", {
                ascending: false
            });

    loading.style.display = "none";


    if (error) {

        console.error(
            "Supabase Error:",
            error
        );

        videoGrid.innerHTML =
            `<p>خطا در دریافت ویدیوها:<br>${escapeHTML(error.message)}</p>`;

        return;
    }


    allVideos = data || [];

    renderVideos(allVideos);
}


// ========================================
// Render Videos
// ========================================

function renderVideos(videos) {

    videoGrid.innerHTML = "";


    if (!videos || videos.length === 0) {

        videoGrid.innerHTML =
            `<p class="loading">ویدیویی پیدا نشد.</p>`;

        return;
    }


    videos.forEach(video => {

        const card =
            document.createElement("div");


        card.className =
            "video-card " +
            (
                video.video_type === "short"
                    ? "short"
                    : "long"
            );


        let thumbnail =
            video.thumbnail_url;


        if (!thumbnail) {

            thumbnail =
                "https://dummyimage.com/800x450/222/fff&text=Berost+Tube";
        }


        card.innerHTML = `

            <img
                class="thumbnail"
                src="${escapeHTML(thumbnail)}"
                alt=""
                loading="lazy"
            >

            <div class="video-info">

                <div class="video-title">
                    ${escapeHTML(video.title)}
                </div>

                <div class="video-meta">

                    ${Number(video.views || 0).toLocaleString("fa-IR")}
                    بازدید
                    ·
                    ${
                        video.video_type === "short"
                            ? "کوتاه"
                            : "بلند"
                    }

                </div>

            </div>

        `;


        card.addEventListener(
            "click",
            () => openPlayer(video)
        );


        videoGrid.appendChild(card);

    });
}


// ========================================
// Video Player
// ========================================

function openPlayer(video) {

    player.src =
        video.video_url;


    document.getElementById(
        "playerTitle"
    ).textContent =
        video.title || "";


    document.getElementById(
        "playerViews"
    ).textContent =
        `${Number(video.views || 0).toLocaleString("fa-IR")} بازدید`;


    document.getElementById(
        "playerDescription"
    ).textContent =
        video.description || "";


    playerModal.classList.add("show");


    increaseViews(video);
}


function closePlayer() {

    player.pause();

    player.src = "";

    playerModal.classList.remove("show");
}


document.getElementById(
    "closePlayer"
).addEventListener(
    "click",
    closePlayer
);


playerModal.addEventListener(
    "click",
    event => {

        if (
            event.target === playerModal
        ) {

            closePlayer();

        }

    }
);


// ========================================
// Increase Views
// ========================================

async function increaseViews(video) {

    const newViews =
        Number(video.views || 0) + 1;


    const { error } =
        await supabaseClient
            .from("videos")
            .update({
                views: newViews
            })
            .eq(
                "id",
                video.id
            );


    if (error) {

        console.error(
            "View update error:",
            error
        );

        return;
    }


    video.views =
        newViews;
}


// ========================================
// Upload Modal
// ========================================

function openUpload() {

    uploadModal.classList.add("show");

}


function closeUpload() {

    uploadModal.classList.remove("show");

}


document.getElementById(
    "openUpload"
).addEventListener(
    "click",
    openUpload
);


document.getElementById(
    "heroUpload"
).addEventListener(
    "click",
    openUpload
);


document.getElementById(
    "closeUpload"
).addEventListener(
    "click",
    closeUpload
);


// ========================================
// Upload Password
// ========================================

document.getElementById(
    "passwordBtn"
).addEventListener(
    "click",
    checkPassword
);


function checkPassword() {

    const password =
        document.getElementById(
            "uploadPassword"
        ).value;


    const error =
        document.getElementById(
            "passwordError"
        );


    if (
        password ===
        UPLOAD_PASSWORD
    ) {

        document.getElementById(
            "passwordStep"
        ).classList.add(
            "hidden"
        );


        document.getElementById(
            "uploadStep"
        ).classList.remove(
            "hidden"
        );


        error.textContent = "";

    } else {

        error.textContent =
            "رمز اشتباه است.";

    }
}


// ========================================
// Video Type
// ========================================

document
    .querySelectorAll(".type-btn")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                document
                    .querySelectorAll(
                        ".type-btn"
                    )
                    .forEach(btn => {

                        btn.classList.remove(
                            "selected"
                        );

                    });


                button.classList.add(
                    "selected"
                );


                currentType =
                    button.dataset.type;

            }
        );

    });


// ========================================
// Upload Video
// ========================================

document.getElementById(
    "uploadBtn"
).addEventListener(
    "click",
    uploadVideo
);


async function uploadVideo() {

    const videoFile =
        document.getElementById(
            "videoFile"
        ).files[0];


    const thumbnailFile =
        document.getElementById(
            "thumbnailFile"
        ).files[0];


    const title =
        document.getElementById(
            "videoTitle"
        ).value.trim();


    const description =
        document.getElementById(
            "videoDescription"
        ).value.trim();


    const status =
        document.getElementById(
            "uploadStatus"
        );


    // ---------- Validation ----------

    if (!videoFile) {

        showUploadError(
            "یک فایل ویدیو انتخاب کن."
        );

        return;
    }


    if (!title) {

        showUploadError(
            "عنوان ویدیو را وارد کن."
        );

        return;
    }


    // ---------- Start ----------

    status.style.color =
        "#aaa";

    status.textContent =
        "در حال آپلود ویدیو...";


    try {

        // ==================================
        // Select Bucket
        // ==================================

        const bucket =
            currentType === "short"
                ? "shorts"
                : "videos";


        // ==================================
        // Video File Name
        // ==================================

        const extension =
            getExtension(
                videoFile.name
            );


        const videoName =
            crypto.randomUUID() +
            "." +
            extension;


        // ==================================
        // Upload Video
        // ==================================

        const {
            error: videoError
        } =
            await supabaseClient
                .storage
                .from(bucket)
                .upload(
                    videoName,
                    videoFile,
                    {
                        cacheControl: "3600",
                        upsert: false,
                        contentType:
                            videoFile.type
                    }
                );


        if (videoError) {

            throw videoError;

        }


        // ==================================
        // Get Video URL
        // ==================================

        const {
            data: videoPublic
        } =
            supabaseClient
                .storage
                .from(bucket)
                .getPublicUrl(
                    videoName
                );


        const videoURL =
            videoPublic.publicUrl;


        // ==================================
        // Thumbnail
        // ==================================

        let thumbnailURL = null;


        if (thumbnailFile) {

            status.textContent =
                "در حال آپلود تصویر...";


            const thumbnailExtension =
                getExtension(
                    thumbnailFile.name
                );


            const thumbnailName =
                crypto.randomUUID() +
                "." +
                thumbnailExtension;


            const {
                error: thumbnailError
            } =
                await supabaseClient
                    .storage
                    .from(bucket)
                    .upload(
                        thumbnailName,
                        thumbnailFile,
                        {
                            cacheControl:
                                "3600",
                            upsert: false,
                            contentType:
                                thumbnailFile.type
                        }
                    );


            if (thumbnailError) {

                throw thumbnailError;

            }


            const {
                data: thumbnailPublic
            } =
                supabaseClient
                    .storage
                    .from(bucket)
                    .getPublicUrl(
                        thumbnailName
                    );


            thumbnailURL =
                thumbnailPublic.publicUrl;

        }


        // ==================================
        // Save Database
        // ==================================

        status.textContent =
            "در حال ذخیره اطلاعات...";


        const {
            error: databaseError
        } =
            await supabaseClient
                .from("videos")
                .insert({

                    title:
                        title,

                    description:
                        description || null,

                    video_url:
                        videoURL,

                    thumbnail_url:
                        thumbnailURL,

                    video_type:
                        currentType,

                    views:
                        0

                });


        if (databaseError) {

            throw databaseError;

        }


        // ==================================
        // Success
        // ==================================

        status.style.color =
            "#4cff88";

        status.textContent =
            "✅ ویدیو با موفقیت آپلود شد!";


        // Reset

        document.getElementById(
            "videoFile"
        ).value = "";


        document.getElementById(
            "thumbnailFile"
        ).value = "";


        document.getElementById(
            "videoTitle"
        ).value = "";


        document.getElementById(
            "videoDescription"
        ).value = "";


        // Reload videos

        await loadVideos();

    }

    catch (error) {

        console.error(
            "UPLOAD ERROR:",
            error
        );


        status.style.color =
            "#ff5555";


        status.textContent =
            "❌ خطا: " +
            (
                error.message ||
                "آپلود انجام نشد."
            );

    }

}


// ========================================
// Upload Error
// ========================================

function showUploadError(message) {

    const status =
        document.getElementById(
            "uploadStatus"
        );


    status.style.color =
        "#ff5555";


    status.textContent =
        "❌ " + message;
}


// ========================================
// Sidebar
// ========================================

document
    .querySelectorAll(".side-item")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                document
                    .querySelectorAll(
                        ".side-item"
                    )
                    .forEach(btn => {

                        btn.classList.remove(
                            "active"
                        );

                    });


                button.classList.add(
                    "active"
                );


                const page =
                    button.dataset.page;


                if (page === "home") {

                    sectionTitle.textContent =
                        "ویدیوهای جدید";

                    renderVideos(
                        allVideos
                    );

                }


                else if (
                    page === "short"
                ) {

                    sectionTitle.textContent =
                        "🎬 ویدیوهای کوتاه";


                    const shorts =
                        allVideos.filter(
                            video =>
                                video.video_type ===
                                "short"
                        );


                    renderVideos(
                        shorts
                    );

                }


                else if (
                    page === "long"
                ) {

                    sectionTitle.textContent =
                        "📺 ویدیوهای بلند";


                    const longs =
                        allVideos.filter(
                            video =>
                                video.video_type ===
                                "long"
                        );


                    renderVideos(
                        longs
                    );

                }

            }
        );

    });


// ========================================
// Search
// ========================================

searchInput.addEventListener(
    "input",
    searchVideos
);


document.getElementById(
    "searchBtn"
).addEventListener(
    "click",
    searchVideos
);


function searchVideos() {

    const query =
        searchInput.value
            .trim()
            .toLowerCase();


    if (!query) {

        renderVideos(
            allVideos
        );

        return;
    }


    const results =
        allVideos.filter(
            video => {

                const title =
                    (
                        video.title ||
                        ""
                    ).toLowerCase();


                const description =
                    (
                        video.description ||
                        ""
                    ).toLowerCase();


                return (
                    title.includes(query) ||
                    description.includes(query)
                );

            }
        );


    renderVideos(results);
}


// ========================================
// Helpers
// ========================================

function getExtension(filename) {

    const parts =
        filename.split(".");


    if (parts.length <= 1) {

        return "bin";

    }


    return parts
        .pop()
        .toLowerCase();
}


function escapeHTML(value) {

    return String(
        value ?? ""
    )
        .replaceAll(
            "&",
            "&amp;"
        )
        .replaceAll(
            "<",
            "&lt;"
        )
        .replaceAll(
            ">",
            "&gt;"
        )
        .replaceAll(
            '"',
            "&quot;"
        )
        .replaceAll(
            "'",
            "&#039;"
        );
}


// ========================================
// Start
// ========================================

loadVideos();