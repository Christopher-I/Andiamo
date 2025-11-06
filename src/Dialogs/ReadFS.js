import React, { Component } from "react";
import { View } from "react-native";
import { WebView } from "react-native-webview";

export default class ReadFS extends Component {
  render() {
    const html = `
    <html>
    <head></head>
      <body>
		<form action="" method="POST" enctype="multipart/form-data">
			<input type="file" name="userFile" id="userFile" accept=".kml, .kmz"><br>
		</form>
		<script type="text/javascript">
			document.getElementById("userFile").onchange = function(e) {
			var file = e.target.files[0];
            var reader = new FileReader();
            reader.onload = function(e) {
				var content = reader.result;
				window.ReactNativeWebView.postMessage(content);
			}
			reader.readAsText(file);
			}
		</script>
	</body>
</html>
    `;

    //var file = event.target.value;
    //window.ReactNativeWebView.postMessage("Hello!");
    return (
      <View style={{ height: "100%", width: "100%" }}>
        <WebView
          textZoom={600}
          source={{ html }}
          onMessage={(event) => {
            alert(event.nativeEvent.data);
          }}
        />
      </View>
    );
  }
}
//export default connect(mapStateToProps, mapDispatchToProps)(ReadFS);
