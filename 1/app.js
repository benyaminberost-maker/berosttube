/* =====================================================
   Berost Tube Classic - Internet Explorer 11
   ===================================================== */

(function () {

    "use strict";


    /* =====================================================
       SUPABASE
       ===================================================== */

    var SUPABASE_URL =
        "https://krmpxadhdqxsbwpeylrn.supabase.co";

    var SUPABASE_KEY =
        "sb_publishable_YdkoYg6ffbW9hzlgF3SAog_s49_gE4N";


    var API_URL =
        SUPABASE_URL + "/rest/v1";

    var STORAGE_URL =
        SUPABASE_URL + "/storage/v1";


    var UPLOAD_PASSWORD =
        "berost91";


    var currentType =
        "short";


    var allVideos =
        [];


    /* =====================================================
       HELPERS
       ===================================================== */

    function byId(id) {

        return document.getElementById(id);

    }


    function escapeHTML(text) {

        if (text === null ||
            text === undefined) {

            return "";

        }


        return String(text)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");

    }


    function extension(filename) {

        var parts =
            filename.split(".");

        if (parts.length < 2) {

            return "bin";

        }

        return parts[
            parts.length - 1
        ].toLowerCase();

    }


    function randomName(filename) {

        var time =
            new Date().getTime();

        var random =
            Math.floor(
                Math.random() * 1000000
            );

        return (
            time +
            "_" +
            random +
            "." +
            extension(filename)
        );

    }


    /* =====================================================
       SUPABASE REQUEST
       ===================================================== */

    function request(
        method,
        url,
        body,
        callback
    ) {

        var xhr =
            new XMLHttpRequest();


        xhr.open(
            method,
            url,
            true
        );


        xhr.setRequestHeader(
            "apikey",
            SUPABASE_KEY
        );


        xhr.setRequestHeader(
            "Authorization",
            "Bearer " + SUPABASE_KEY
        );


        if (
            body &&
            typeof body === "string"
        ) {

            xhr.setRequestHeader(
                "Content-Type",
                "application/json"
            );

        }


        xhr.onreadystatechange =
            function () {

                if (
                    xhr.readyState !== 4
                ) {

                    return;

                }


                if (
                    xhr.status >= 200 &&
                    xhr.status < 300
                ) {

                    var result =
                        null;


                    if (
                        xhr.responseText
                    ) {

                        try {

                            result =
                                JSON.parse(
                                    xhr.responseText
                                );

                        } catch (e) {

                            result =
                                xhr.responseText;

                        }

                    }


                    callback(
                        null,
                        result
                    );

                } else {

                    var error =
                        "HTTP " +
                        xhr.status;


                    if (
                        xhr.responseText
                    ) {

                        try {

                            var errorData =
                                JSON.parse(
                                    xhr.responseText
                                );


                            if (
                                errorData.message
                            ) {

                                error =
                                    errorData.message;

                            } else if (
                                errorData.error
                            ) {

                                error =
                                    errorData.error;

                            }

                        } catch (e2) {

                            error =
                                xhr.responseText;

                        }

                    }


                    callback(
                        new Error(error),
                        null
                    );

                }

            };


        xhr.send(
            body || null
        );

    }


    /* =====================================================
       LOAD VIDEOS
       ===================================================== */

    function loadVideos() {

        var loading =
            byId("loading");


        var grid =
            byId("videoGrid");


        loading.style.display =
            "block";


        grid.innerHTML =
            "";


        var url =
            API_URL +
            "/videos" +
            "?select=*" +
            "&order=created_at.desc";


        request(
            "GET",
            url,
            null,
            function (error, data) {

                loading.style.display =
                    "none";


                if (error) {

                    grid.innerHTML =
                        "<p>خطا در دریافت ویدیوها: " +
                        escapeHTML(
                            error.message
                        ) +
                        "</p>";

                    return;

                }


                allVideos =
                    data || [];


                renderVideos(
                    allVideos
                );

            }
        );

    }


    /* =====================================================
       RENDER
       ===================================================== */

    function renderVideos(videos) {

        var grid =
            byId("videoGrid");


        grid.innerHTML =
            "";


        if (
            !videos ||
            videos.length === 0
        ) {

            grid.innerHTML =
                "<p>ویدیویی پیدا نشد.</p>";

            return;

        }


        var i;


        for (
            i = 0;
            i < videos.length;
            i++
        ) {

            createVideoCard(
                videos[i]
            );

        }

    }


    function createVideoCard(video) {

        var grid =
            byId("videoGrid");


        var card =
            document.createElement(
                "div"
            );


        card.className =
            "videoCard " +
            (
                video.video_type === "short"
                    ? "short"
                    : "long"
            );


        var thumbnail =
            video.thumbnail_url;


        if (!thumbnail) {

            thumbnail =
                "https://dummyimage.com/800x450/cccccc/333333&text=Berost+Tube";

        }


        card.innerHTML =

            '<img class="thumbnail" src="' +
            escapeHTML(thumbnail) +
            '" alt="">' +

            '<div class="videoTitle">' +
            escapeHTML(
                video.title
            ) +
            '</div>' +

            '<div class="videoMeta">' +
            Number(
                video.views || 0
            ).toLocaleString() +
            ' بازدید - ' +
            (
                video.video_type === "short"
                    ? "کوتاه"
                    : "بلند"
            ) +
            '</div>';


        card.onclick =
            function () {

                openPlayer(video);

            };


        grid.appendChild(
            card
        );

    }


    /* =====================================================
       PLAYER
       ===================================================== */

    function openPlayer(video) {

        var modal =
            byId("playerModal");


        var player =
            byId("videoPlayer");


        player.src =
            video.video_url;


        byId("playerTitle")
            .innerHTML =
            escapeHTML(
                video.title
            );


        byId("playerViews")
            .innerHTML =
            Number(
                video.views || 0
            ).toLocaleString() +
            " بازدید";


        byId("playerDescription")
            .innerHTML =
            escapeHTML(
                video.description || ""
            );


        modal.className =
            "modal show";


        increaseViews(
            video
        );

    }


    function closePlayer() {

        var player =
            byId("videoPlayer");


        player.pause();


        player.src =
            "";


        byId("playerModal")
            .className =
            "modal";

    }


    byId("closePlayer")
        .onclick =
        closePlayer;


    byId("playerModal")
        .onclick =
        function (event) {

            if (
                event.target ===
                byId("playerModal")
            ) {

                closePlayer();

            }

        };


    /* =====================================================
       VIEWS
       ===================================================== */

    function increaseViews(video) {

        var views =
            Number(
                video.views || 0
            ) + 1;


        var url =
            API_URL +
            "/videos?id=eq." +
            encodeURIComponent(
                video.id
            );


        var body =
            JSON.stringify({
                views: views
            });


        request(
            "PATCH",
            url,
            body,
            function (error) {

                if (!error) {

                    video.views =
                        views;

                }

            }
        );

    }


    /* =====================================================
       UPLOAD MODAL
       ===================================================== */

    function openUpload() {

        byId("uploadModal")
            .className =
            "modal";


        byId("passwordBox")
            .style.display =
            "block";


        byId("uploadForm")
            .style.display =
            "none";


        byId("uploadPassword")
            .value =
            "";


        byId("passwordError")
            .innerHTML =
            "";

    }


    function closeUpload() {

        byId("uploadModal")
            .className =
            "modal";

    }


    byId("uploadTop")
        .onclick =
        openUpload;


    byId("uploadWelcome")
        .onclick =
        openUpload;


    byId("closeUpload")
        .onclick =
        closeUpload;


    /* =====================================================
       PASSWORD
       ===================================================== */

    byId("passwordButton")
        .onclick =
        function () {

            var password =
                byId("uploadPassword")
                    .value;


            if (
                password ===
                UPLOAD_PASSWORD
            ) {

                byId("passwordBox")
                    .style.display =
                    "none";


                byId("uploadForm")
                    .style.display =
                    "block";


                byId("passwordError")
                    .innerHTML =
                    "";

            } else {

                byId("passwordError")
                    .innerHTML =
                    "رمز اشتباه است.";

            }

        };


    /* =====================================================
       VIDEO TYPE
       ===================================================== */

    var typeButtons =
        document.getElementsByClassName(
            "typeButton"
        );


    var i;


    for (
        i = 0;
        i < typeButtons.length;
        i++
    ) {

        typeButtons[i].onclick =
            function () {

                var j;


                for (
                    j = 0;
                    j < typeButtons.length;
                    j++
                ) {

                    typeButtons[j]
                        .className =
                        "typeButton";

                }


                this.className =
                    "typeButton selected";


                currentType =
                    this.getAttribute(
                        "data-type"
                    );

            };

    }


    /* =====================================================
       UPLOAD FILE
       ===================================================== */

    function uploadFile(
        bucket,
        file,
        callback
    ) {

        var filename =
            randomName(
                file.name
            );


        var url =
            STORAGE_URL +
            "/object/" +
            bucket +
            "/" +
            filename;


        var xhr =
            new XMLHttpRequest();


        xhr.open(
            "POST",
            url,
            true
        );


        xhr.setRequestHeader(
            "apikey",
            SUPABASE_KEY
        );


        xhr.setRequestHeader(
            "Authorization",
            "Bearer " +
            SUPABASE_KEY
        );


        xhr.setRequestHeader(
            "x-upsert",
            "false"
        );


        xhr.onreadystatechange =
            function () {

                if (
                    xhr.readyState !== 4
                ) {

                    return;

                }


                if (
                    xhr.status >= 200 &&
                    xhr.status < 300
                ) {

                    callback(
                        null,
                        filename
                    );

                } else {

                    var message =
                        "آپلود فایل ناموفق بود";


                    try {

                        var data =
                            JSON.parse(
                                xhr.responseText
                            );


                        if (
                            data.message
                        ) {

                            message =
                                data.message;

                        }

                    } catch (e) {}


                    callback(
                        new Error(message),
                        null
                    );

                }

            };


        xhr.send(
            file
        );

    }


    /* =====================================================
       PUBLIC URL
       ===================================================== */

    function publicURL(
        bucket,
        filename
    ) {

        return (
            STORAGE_URL +
            "/object/public/" +
            bucket +
            "/" +
            filename
        );

    }


    /* =====================================================
       UPLOAD VIDEO
       ===================================================== */

    byId("uploadButton")
        .onclick =
        function () {

            var videoFile =
                byId("videoFile")
                    .files[0];


            var thumbnailFile =
                byId("thumbnailFile")
                    .files[0];


            var title =
                byId("videoTitle")
                    .value;


            var description =
                byId("videoDescription")
                    .value;


            var status =
                byId("uploadStatus");


            title =
                title.replace(
                    /^\s+|\s+$/g,
                    ""
                );


            description =
                description.replace(
                    /^\s+|\s+$/g,
                    ""
                );


            if (!videoFile) {

                status.innerHTML =
                    "لطفاً فایل ویدیو را انتخاب کنید.";

                return;

            }


            if (!title) {

                status.innerHTML =
                    "لطفاً عنوان ویدیو را وارد کنید.";

                return;

            }


            var bucket =
                currentType === "short"
                    ? "shorts"
                    : "videos";


            status.style.color =
                "#555555";


            status.innerHTML =
                "در حال آپلود ویدیو...";


            uploadFile(
                bucket,
                videoFile,
                function (
                    videoError,
                    videoFilename
                ) {

                    if (videoError) {

                        status.style.color =
                            "#cc0000";


                        status.innerHTML =
                            "خطا: " +
                            escapeHTML(
                                videoError.message
                            );

                        return;

                    }


                    var videoURL =
                        publicURL(
                            bucket,
                            videoFilename
                        );


                    uploadThumbnail(
                        bucket,
                        thumbnailFile,
                        function (
                            thumbnailError,
                            thumbnailURL
                        ) {

                            if (
                                thumbnailError
                            ) {

                                status.style.color =
                                    "#cc0000";


                                status.innerHTML =
                                    "خطا: " +
                                    escapeHTML(
                                        thumbnailError.message
                                    );

                                return;

                            }


                            status.innerHTML =
                                "در حال ذخیره اطلاعات...";


                            saveVideo(
                                title,
                                description,
                                videoURL,
                                thumbnailURL,
                                currentType,
                                function (
                                    saveError
                                ) {

                                    if (
                                        saveError
                                    ) {

                                        status.style.color =
                                            "#cc0000";


                                        status.innerHTML =
                                            "خطا: " +
                                            escapeHTML(
                                                saveError.message
                                            );

                                        return;

                                    }


                                    status.style.color =
                                        "#008000";


                                    status.innerHTML =
                                        "ویدیو با موفقیت آپلود شد.";


                                    byId(
                                        "videoFile"
                                    ).value =
                                        "";


                                    byId(
                                        "thumbnailFile"
                                    ).value =
                                        "";


                                    byId(
                                        "videoTitle"
                                    ).value =
                                        "";


                                    byId(
                                        "videoDescription"
                                    ).value =
                                        "";


                                    loadVideos();

                                }
                            );

                        }
                    );

                }
            );

        };


    /* =====================================================
       THUMBNAIL
       ===================================================== */

    function uploadThumbnail(
        bucket,
        file,
        callback
    ) {

        if (!file) {

            callback(
                null,
                null
            );

            return;

        }


        uploadFile(
            bucket,
            file,
            function (
                error,
                filename
            ) {

                if (error) {

                    callback(
                        error,
                        null
                    );

                    return;

                }


                callback(
                    null,
                    publicURL(
                        bucket,
                        filename
                    )
                );

            }
        );

    }


    /* =====================================================
       SAVE VIDEO
       ===================================================== */

    function saveVideo(
        title,
        description,
        videoURL,
        thumbnailURL,
        type,
        callback
    ) {

        var body =
            JSON.stringify({

                title:
                    title,

                description:
                    description || null,

                video_url:
                    videoURL,

                thumbnail_url:
                    thumbnailURL,

                video_type:
                    type,

                views:
                    0

            });


        request(
            "POST",
            API_URL + "/videos",
            body,
            function (
                error
            ) {

                callback(
                    error
                );

            }
        );

    }


    /* =====================================================
       SIDEBAR
       ===================================================== */

    var menus =
        document.getElementsByClassName(
            "menu"
        );


    for (
        i = 0;
        i < menus.length;
        i++
    ) {

        menus[i].onclick =
            function () {

                var j;


                for (
                    j = 0;
                    j < menus.length;
                    j++
                ) {

                    menus[j]
                        .className =
                        "menu";

                }


                this.className =
                    "menu active";


                var page =
                    this.getAttribute(
                        "data-page"
                    );


                if (
                    page === "home"
                ) {

                    byId(
                        "sectionTitle"
                    ).innerHTML =
                        "ویدیوهای جدید";


                    renderVideos(
                        allVideos
                    );

                }


                if (
                    page === "short"
                ) {

                    byId(
                        "sectionTitle"
                    ).innerHTML =
                        "ویدیوهای کوتاه";


                    renderVideos(
                        filterVideos(
                            "short"
                        )
                    );

                }


                if (
                    page === "long"
                ) {

                    byId(
                        "sectionTitle"
                    ).innerHTML =
                        "ویدیوهای بلند";


                    renderVideos(
                        filterVideos(
                            "long"
                        )
                    );

                }

            };

    }


    function filterVideos(type) {

        var result =
            [];

        var i;


        for (
            i = 0;
            i < allVideos.length;
            i++
        ) {

            if (
                allVideos[i]
                    .video_type ===
                type
            ) {

                result.push(
                    allVideos[i]
                );

            }

        }


        return result;

    }


    /* =====================================================
       SEARCH
       ===================================================== */

    byId("searchButton")
        .onclick =
        search;


    byId("searchInput")
        .onkeyup =
        function (event) {

            event =
                event ||
                window.event;


            if (
                event.keyCode === 13
            ) {

                search();

            }

        };


    function search() {

        var query =
            byId("searchInput")
                .value;


        query =
            query.replace(
                /^\s+|\s+$/g,
                ""
            ).toLowerCase();


        if (!query) {

            renderVideos(
                allVideos
            );

            return;

        }


        var results =
            [];


        var i;


        for (
            i = 0;
            i < allVideos.length;
            i++
        ) {

            var title =
                (
                    allVideos[i]
                        .title ||
                    ""
                ).toLowerCase();


            var description =
                (
                    allVideos[i]
                        .description ||
                    ""
                ).toLowerCase();


            if (
                title.indexOf(
                    query
                ) !== -1
                ||
                description.indexOf(
                    query
                ) !== -1
            ) {

                results.push(
                    allVideos[i]
                );

            }

        }


        renderVideos(
            results
        );

    }


    /* =====================================================
       START
       ===================================================== */

    loadVideos();


})();