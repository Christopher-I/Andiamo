export default class CommonMobile {
  init() {}

  navigation = null;
  guide = nul;
  static handleShowPathLink = (place, navigation, guide) => {
    this.navigation = navigation;
    this.guide = guide;
    if (place == null) return "";
    console.log("_handleShowPathLink2", place.Link.type);
    if (place.Link.type === "none") return;
    if (place.Link.type === "audio") this.testAudio(place.Link.value);
    else if (place.Link.type === "section") this.testSection(place.Link.value);
    else if (place.Link.type === "url") this.testURL(place.Link.value);
    else if (place.Link.type === "path") {
      let pathlink_place = this.guide.places.getPlace(place.Link.value);
      if (pathlink_place === null) return;
      //console.log("pathlink_place", pathlink_place);
      const closest = pathlink_place.findClosestPointInPath(place.Lat, place.Longi);
      //console.log("closest", closest);
      if (closest !== null) {
        this.testVideo(pathlink_place, closest.elapsed_time);
      }
    }
  };

  testVideo = (pathlink_place, elapsed_time) => {
    // setYouTubeDialogShow(true);
    // return;
    // if(typeof pathlink_place.Link === "undefined") return;
    if (pathlink_place.Link.type !== "video") return;
    let video_url = pathlink_place.Link.value;
    if (typeof video_url === "undefined") return;
    if (video_url === "") return;

    let video_start = 0;
    let videoLinkOffset = 0;
    try {
      videoLinkOffset = pathlink_place.Link.offset;
      video_start = parseInt(videoLinkOffset);
    } catch (e) {}
    console.log("=========================testVideo", video_start);
    video_start += elapsed_time;
    //console.log("testVideo", video_start, elapsed_time);
    //if (video_url.includes("https://www.youtu") || video_url.includes("https://youtu")) {
    let video_url_parts = video_url.split("/");
    let yvideo = video_url_parts[video_url_parts.length - 1];
    yvideo = yvideo.replace("watch?v=", "");

    // let video_html = `<iframe id=MyYoutubeIframe" style="max-width: 100%; width: 640px; height: 480px;"
    //                       src="https://www.youtube.com/embed/${yvideo}?start=${video_start}&autoplay=1&mute=1" frameborder="0" allowfullscreen="allowfullscreen">
    //                   </iframe>`;

    // let video_html = `<div>This wil be rendered</div>
    //                   <script>
    //                     alert('testing')
    //                   </script>`;
    let random = Math.random().toString();
    let video_html = `<style>.container {
      position: relative;
      width: 100%;
      height: 0;
      padding-bottom: 56.25%;
  }
  .video {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
  }
    </style>
    <div class="container">
    <div id="player${random}" class="video"></div>
    </div>
    <script src="https://www.youtube.com/iframe_api"></script>
    <script id='ytscript${random}'>
          var player;
          if(window.YouTubeIframeAPIReady === true) {
            player = new YT.Player('player${random}', {
            height: '390',
            width: 'auto',
            videoId: '${yvideo}',
        playerVars: { 'autoplay': 1, 'controls': 1, 'start': ${video_start}, 'mute': 1 },
            events: {
              'onReady': onPlayerReady,
              'onStateChange': onPlayerStateChange
            }
          });
          }
          function onYouTubeIframeAPIReady() {
            window.YouTubeIframeAPIReady = true;
            player = new YT.Player('player${random}', {
              height: '390',
              width: 'auto',
              videoId: '${yvideo}',
          playerVars: { 'autoplay': 1, 'controls': 1, 'start': ${video_start}, 'mute': 1 },
              events: {
                'onReady': onPlayerReady,
                'onStateChange': onPlayerStateChange
              }
            });
          }
          function onPlayerReady(event) {
            //event.target.playVideo();
            setTimeout(() => getTime(), 1000);
          }

        function getTime() {
            window.TimeFromYoutube(player.getCurrentTime(), ${pathlink_place.ID}, player.getPlayerState(), ${videoLinkOffset});
            setTimeout(() => getTime(), 1000);
          }

          function onPlayerStateChange(event) {
            window.StateFromYoutube(event);
          }
    </script>`;
    navigation.navigate("HTMLViewer", { html: video_html, place: this._place, title: "Video link" });

    // dispatch(slice1Actions.resetHomeScreen({ value: null }));
    // dispatch(slice1Actions.setHTMLTitle({ value: "Video" }));
    // dispatch(slice1Actions.setHTMLToSHow({ value: video_html }));
    // dispatch(slice1Actions.setShowHTMLReader({ value: true }));
    // window.location.href = "#home-start";
    // let homeDiv = document.getElementById("home-content-start");
    // homeDiv.scrollIntoView();

    // setHTMLContent(video_html);
    // setHTMLReaderModal(true);
  };

  testAudio = (audio_url) => {
    let audioType = "audio/mpeg";
    if (audio_url.toUpperCase().endsWith("WAV")) audioType = "audio/wav";
    else if (audio_url.toUpperCase().endsWith("OGG")) audioType = "audio/ogg";
    else if (audio_url.toUpperCase().endsWith("MP3")) audioType = "audio/mpeg";
    else audioType = "audio/mp4";
    const audio_html = `<audio style="max-width: 100%; width: 600px;" controls="controls" controlsList="nodownload" autoplay>
          <source src="${audio_url}" type="${audioType}">
        Audio format not supported use mp3, wav, m4a or ogg.
        </audio>`;
    navigation.navigate("HTMLViewer", { html: audio_html, place: this._place, title: "Audio link" });
    // dispatch(slice1Actions.setHTMLTitle({ value: "Audio" }));
    // dispatch(slice1Actions.setHTMLToSHow({ value: audio_html }));
    // dispatch(slice1Actions.setShowHTMLReader({ value: true }));
    // window.location.href = "#home-start";
    // let homeDiv = document.getElementById("home-content-start");
    // homeDiv.scrollIntoView();
    // setHTMLContent(audio_html);
    // setHTMLReaderModal(true);
  };

  testSection = (section_id) => {
    console.log("testSection");
    let section = this.guide.findSection(section_id);
    if (section == null) {
      //Alert.alert("section not found");
      return;
    }
    let htmlString = section.html;
    navigation.navigate("HTMLViewer", { html: htmlString, place: null, title: "Info link" });

    // dispatch(slice1Actions.setHTMLTitle({ value: section.Title }));
    // dispatch(slice1Actions.setHTMLToSHow({ value: htmlString }));
    // dispatch(slice1Actions.setShowHTMLReader({ value: true }));
    // window.location.href = "#home-start";
    // let homeDiv = document.getElementById("home-content-start");
    // homeDiv.scrollIntoView();
    // props.onHide();

    // setHTMLContent(htmlString);
    // setHTMLReaderModal(true);
  };

  testURL = (url) => {
    // let win = window.open(url, "_blank");
    // win.focus();
    navigation.navigate("StreetView", { place: null, mode: "url", url_string: url, title: "URL link" });
  };
}
