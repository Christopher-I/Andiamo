import "react-native-gesture-handler";
import { LogBox } from "react-native";

import { Provider } from "react-redux";
import { MenuProvider } from "react-native-popup-menu";
// import { YellowBox } from "react-native";
import _ from "lodash";
//import { navigationRef } from "./src/Navigation/NavigationService";
// import { store, persistor } from "./src/Store/Store";
import { store } from "./src/Store/Store";
//import AppDrawerNavigator from "./src/Navigation/Navigation";
import { useFonts } from "expo-font";
import { preloadGuide } from "./src/Store/Actions/Actions";
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import RootNavigator from "./src/Navigation/Navigation";
import { NativeBaseProvider } from "native-base";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
//import { vexo } from 'vexo-analytics';
//import registerNNPushToken from 'native-notify';

// YellowBox.ignoreWarnings(["Setting a timer"]);
// YellowBox.ignoreWarnings(["Setting a timer for a long period of time"]);
// let tracking_id = Platform.OS === "ios" ? "UA-252264346-3" : "UA-252264346-2";
// const analytics = new Analytics(tracking_id);
// analytics
//   .hit(new PageHit("App Launch"))
//   .then(() => console.log("analytics app launch success"))
//   .catch((e) => console.log(e.message));

//Analytics
//vexo('531ef3d8-aeb9-4f05-95e7-58ec056c9a85');
// import Aptabase from "@aptabase/react-native";
// import { trackEvent } from "@aptabase/react-native";

// Aptabase.init("A-US-4780629805");

LogBox.ignoreLogs([
  "Your project is accessing the following APIs from a deprecated global rather than a module import",
  "YellowBox has been replaced",
  "Cannot update a component from inside",
  "Can't perform a React state update on an unmounted",
  "Excessive number",
  "Encountered an error loading page",
  "interpolate() was renamed to interpolateNode()",
  "Calling %s on the ref of an Animated component is no longer necessary",
  "@firebase/firestore:",
  "AsyncStorage has been extracted from react-native core",
  "ViewPropTypes will be removed from React Native. Migrate to ViewPropTypes exported from 'deprecated-react-native-prop-types'.",
  "NativeBase: The contrast ratio of",
  "[react-native-gesture-handler] Seems like you're using an old API with gesture components, check out new Gestures system!",
  "EventEmitter.removeListener('didUpdateDimensions', ...): Method has been deprecated.",
]);

// const prefix = Linking.createURL("/");
// const linking = {
//   prefixes: [prefix],
// };
//init();

//preloadGuide(163);

export default function App() {
  const [loaded, error] = useFonts({
    "Helvetica Neue": require("./src/assets/fonts/helveticaneue.ttf"),
    "ProximaNova-Light": require("./src/assets/fonts/proximanova-light.otf"),
  });

  //trackEvent("launched", 1 );
  //registerNNPushToken(29496, 'jAm8oKCaD2rAeoGFLiSo6v');
  // const [data, setData] = useState(null);
  // useEffect(() => {
  //   Linking.addEventListener("url", handleOpenURL);
  //   return () => {
  //     Linking.removeEventListener("url");
  //   };
  // }, []);

  // const handleOpenURL = (event) => {
  //   //console.log("handleOpenURL", event.url);
  //   let data = Linking.parse(event.url);
  //   setData(data);
  //   console.log("handleOpenURL data", JSON.stringify(data));
  //   Alert.alert(`Linked: ${JSON.stringify(data)}`);
  //   // const route = e.url.replace(/.*?:\/\//g, "");
  // };

  // const SimpleApp = createAppContainer(createStackNavigator({...}));

  // const prefix = Linking.makeUrl("/");
  // const linking = {
  //   prefixes: [prefix],
  //   config: {
  //     screens: {
  //       Home: "home",
  //       Settings: "settings",
  //     },
  //   },
  // };

  // const MainApp = () => <SimpleApp uriPrefix={prefix} />;
  return (
    // <MenuProvider>
    //   <Provider store={store}>
    //     <PersistGate loading={null} persistor={persistor}>
    //       <AppDrawerNavigator
    //         // uriPrefix={prefix}
    //         ref={(navigatorRef) => {
    //           NavigationService.setTopLevelNavigator(navigatorRef);
    //         }}
    //       />
    //     </PersistGate>
    //   </Provider>
    // </MenuProvider>
    <GestureHandlerRootView>
      <NativeBaseProvider>
        <MenuProvider>
          <Provider store={store}>
            <NavigationContainer>
              {/* <AppDrawerNavigator
            // uriPrefix={prefix}
            ref={(navigatorRef) => {
              NavigationService.setTopLevelNavigator(navigatorRef);
            }}
          /> */}
              <RootNavigator />
            </NavigationContainer>
          </Provider>
        </MenuProvider>
      </NativeBaseProvider>
    </GestureHandlerRootView>
  );
}

function mapStateToProps(state) {
  return {
    activityIndicator: state.theGuideReducer.activityIndicator,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onPreloadGuide: (guide_id) => dispatch(preloadGuide(guide_id)),
  };
}

