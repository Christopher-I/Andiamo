import React from "react";
import { COLORS } from "../Common/Common";

import BirdsEyeView from "../Screens/BirdsEyeView";
import Groups from "../Screens/Groups";
import Categories from "../Screens/Categories";
import Chapters from "../Screens/Chapters";
import Sections from "../Screens/Sections";
import GuideInfo from "../Screens/GuideInfo";
import Guides from "../Screens/Guides";
import Login from "../Screens/Login";
import MultiSelectDialog from "../Dialogs/MultiSelect";
import Settings from "../Screens/Settings";
import WelcomeScreen from "../Screens/WelcomeScreen";
import Tickets from "../Screens/Tickets";
import Map from "../Screens/Map";
import Schedule from "../Screens/Schedule";
import Places from "../Screens/PlacesScreen";
import GuideDownload from "../Screens/GuideDownload";

import About from "../Dialogs/About";
import ColorDialog from "../Dialogs/ColorDialog";
import Help from "../Dialogs/Help";
import GeoChart from "../Dialogs/GeoChart";
import EventEdit from "../Dialogs/EventEdit";
import MoveEvents from "../Dialogs/MoveEvents";
import GuideDetails from "../Dialogs/GuideDetails";
import UserDetails from "../Dialogs/UserDetails";
import UserEdit from "../Dialogs/UserEdit";
import GuidesLocal from "../Dialogs/GuidesLocal";
import GuidesOnline from "../Dialogs/GuidesOnline";
import GuideVideos from "../Dialogs/GuideVideos";
import PlaceDetails from "../Dialogs/PlaceDetails";
import PlaceEdit from "../Dialogs/PlaceEdit";
import MapDialog from "../Dialogs/MapDialog";
import SectionEdit from "../Dialogs/SectionEdit";
import ImageDialog from "../Dialogs/ImageDialog";
import ImagePickerMulti from "../Dialogs/ImagePickerMulti";

import GuideEdit from "../Dialogs/GuideEdit";
import Cities from "../Dialogs/Cities";
import StreetView from "../Dialogs/StreetView";
import HTMLEditor from "../Dialogs/HTMLEditor";
import HTMLViewer from "../Dialogs/HTMLViewer";
import HTMLDisplay from "../Dialogs/HTMLDisplay";

import HTMLLinksDialog from "../Dialogs/HTMLLinksDialog";
import HTMLInsertDialog from "../Dialogs/HTMLInsertDialog";
import SectionSelect from "../Dialogs/SectionSelect";
import OrderList from "../Dialogs/OrderList";
import IconsDialog from "../Dialogs/IconsDialog";
import ReviewDialog from "../Dialogs/ReviewDialog";
import ReviewsDialog from "../Dialogs/ReviewsDialog";
// import SectionsDialog from "../Dialogs/SectionsDialog";
import GuideSettings from "../Dialogs/GuideSettings";
import UsersDialog from "../Dialogs/UsersDialog";
import UserLocation from "../Dialogs/UserLocationNew";
import AiDialog from "../Dialogs/AiDialog";
import AiSearch from "../Dialogs/AiSearch";
import TripAI from "../Dialogs/TripAI";
import MenuDialog from "../Dialogs/MenuDialog";
import MenuList from "../Dialogs/MenuList";
import ReadFS from "../Dialogs/ReadFS";
import KMLInput from "../Dialogs/KMLInput";
import GuideExport from "../Dialogs/GuideExport";
import GuideTranslate from "../Dialogs/GuideTranslate";
import DateTimeSelection from "../Dialogs/DateTimeSelection";
import BucketList from "../Dialogs/BucketList";

const screens = [
  {
    // name: "MainScreen",
    // component: MainScreen,
    name: "BottomTabs",
    component: BottomTabs,
    options: {
      headerShown: false,
    },
    //     path: "home/:guide",
  },
  {
    name: "WelcomeScreen",
    component: WelcomeScreen,
    options: {
      headerShown: false,
    },
  },

  {
    name: "Guides",
    component: Guides,
    options: {
      headerTitle: `Local Guides`,
      headerTintColor: COLORS.BLUE,
      headerBackTitleVisible: false,
    },
  },
  {
    name: "Categories",
    component: Categories,
  },
  {
    name: "Chapters",
    component: Chapters,
  },
  {
    name: "ReadFS",
    component: ReadFS,
  },
  {
    name: "GuideTranslate",
    component: GuideTranslate,
    options: {
      headerTitle: "Translate Guide",
      headerTintColor: COLORS.BLUE,
    },
  },
  {
    name: "DateTimeSelection",
    component: DateTimeSelection,
    options: {
      headerTitle: "Select Date time",
      headerTintColor: COLORS.BLUE,
    },
  },
  {
    name: "KMLInput",
    component: KMLInput,
    options: {
      headerTitle: "Import",
      headerTintColor: COLORS.BLUE,
    },
  },
  {
    name: "GuideExport",
    component: GuideExport,
    options: {
      headerTitle: "Export Places",
      headerTintColor: COLORS.BLUE,
    },
  },
  {
    name: "Sections",
    component: Sections,
    // options: {
    //   headerTitle: `${global.chapter_title}`,
    //   headerTintColor: COLORS.BLUE,
    // },
  },
  {
    name: "Cities",
    component: Cities,
  },
  {
    name: "GuideSettings",
    component: GuideSettings,
  },
  {
    name: "UsersDialog",
    component: UsersDialog,
  },
  {
    name: "UserLocation",
    component: UserLocation,
    options: {
      headerTitle: "Record Location",
      headerTintColor: COLORS.BLUE,
    },
  },
  {
    name: "AiDialog",
    component: AiDialog,
    options: {},
  },
  {
    name: "AiSearch",
    component: AiSearch,
    options: {},
  },
  {
    name: "TripAI",
    component: TripAI,
    options: {},
  },
  {
    name: "MenuDialog",
    component: MenuDialog,
    options: {
      headerTitle: "Menu",
      headerTintColor: COLORS.BLUE,
      headerBackTitleVisible: true,
    },
  },
  {
    name: "IconsDialog",
    component: IconsDialog,
    options: {
      headerTitle: "Choose Icon",
      headerTintColor: COLORS.BLUE,
      headerBackTitleVisible: false,
    },
  },
  {
    name: "ReviewDialog",
    component: ReviewDialog,
    options: {
      headerTitle: "Submit Review",
    },
  },
  {
    name: "ReviewsDialog",
    component: ReviewsDialog,
    options: {
      headerTitle: "View Reviews",
    },
  },
  {
    name: "OrderList",
    component: OrderList,
    options: {
      headerTitle: `Order List`,
      headerTintColor: COLORS.BLUE,
      headerBackTitleVisible: false,
    },
  },
  {
    name: "StreetView",
    component: StreetView,
  },
  {
    name: "HTMLLinksDialog",
    component: HTMLLinksDialog,
  },

  {
    name: "SectionSelect",
    component: SectionSelect,
    options: {
      headerTitle: `Select Section`,
      headerTintColor: COLORS.BLUE,
      headerBackTitleVisible: false,
    },
  },
  ,
  {
    name: "HTMLInsertDialog",
    component: HTMLInsertDialog,
  },
  {
    name: "HTMLEditor",
    component: HTMLEditor,
  },

  {
    name: "HTMLDisplay",
    component: HTMLDisplay,
  },

  {
    name: "HTMLViewer",
    component: HTMLViewer,
  },
  {
    name: "GuideEdit",
    component: GuideEdit,
  },
  {
    name: "BucketList",
    component: BucketList,
  },
  {
    name: "ImageDialog",
    component: ImageDialog,
    options: {
      headerShown: false,
    },
  },
  {
    name: "ImagePickerMulti",
    component: ImagePickerMulti,
  },
  {
    name: "Groups",
    component: Groups,
  },
  {
    name: "GuideInfo",
    component: GuideInfo,
    options: {
      headerTitle: `Info`,
      headerTintColor: COLORS.BLUE,
      headerBackTitleVisible: false,
    },
  },
  {
    name: "Login",
    component: Login,
    options: {
      headerTitle: ``,
      //     headerTintColor: COLORS.BLUE,
      //     headerBackTitleVisible: false,
    },
  },
  {
    name: "Tickets",
    component: Tickets,
    options: {
      headerShown: false,
    },
  },
  // {
  //   name: "GuideDownload",
  //   component: GuideDownload,
  //   options: {
  //     headerShown: false,
  //   },
  // },
  {
    name: "MapStack",
    component: Map,
    options: {
      headerShown: false,
    },
  },
  // {
  //   name: "Places",
  //   component: PlacesScreen,
  //   options: {
  //     headerShown: false,
  //   },
  // },
  {
    name: "ScheduleStack",
    component: Schedule,
    options: {
      headerShown: false,
    },
  },
  {
    name: "PlacesStack",
    component: Places,
    options: {
      headerShown: false,
    },
  },
  {
    name: "GuideDownloadStack",
    component: GuideDownload,
    options: {
      headerShown: false,
    },
  },
  {
    name: "MultiSelectDialog",
    component: MultiSelectDialog,
    // options: {
    //   labelStyle: {
    //     //fontFamily: 'SomeFont',
    //     color: "#3498db",
    //   },
    // },
  },
  {
    name: "MenuList",
    component: MenuList,
    options: {
      labelStyle: {
        color: "#3498db",
      },
    },
  },
  {
    name: "Settings",
    component: Settings,
  },
  {
    name: "PlaceDetails",
    component: PlaceDetails,
    options: {
      headerTitle: `Place Details`,
      headerTintColor: COLORS.BLUE,
      headerBackTitleVisible: false,
    },
  },
  {
    name: "PlaceEdit",
    component: PlaceEdit,
  },
  {
    name: "SectionEdit",
    component: SectionEdit,
  },

  {
    name: "About",
    component: About,
    options: {
      headerTitle: `About`,
      headerTintColor: COLORS.BLUE,
      headerBackTitleVisible: false,
    },
  },

  {
    name: "ColorDialog",
    component: ColorDialog,
    options: {
      headerTitle: `Color`,
      headerTintColor: COLORS.BLUE,
      headerBackTitleVisible: false,
    },
  },

  {
    name: "Help",
    component: Help,
    options: {
      headerTitle: `Help`,
      headerTintColor: COLORS.BLUE,
      headerBackTitleVisible: false,
    },
  },

  {
    name: "GeoChart",
    component: GeoChart,
    options: {
      headerTitle: `GeoChart`,
      headerTintColor: COLORS.BLUE,
      headerBackTitleVisible: false,
    },
  },

  {
    name: "MapDialog",
    component: MapDialog,
  },
  {
    name: "EventEdit",
    component: EventEdit,
  },
  {
    name: "MoveEvents",
    component: MoveEvents,
  },
  {
    name: "GuideDetails",
    component: GuideDetails,
    options: {
      headerTitle: `Guide Details`,
      headerTintColor: COLORS.BLUE,
      headerBackTitleVisible: false,
    },
  },
  {
    name: "UserDetails",
    component: UserDetails,
    options: {
      headerTitle: `User Details`,
      headerTintColor: COLORS.BLUE,
      headerBackTitleVisible: false,
    },
  },

  {
    name: "UserEdit",
    component: UserEdit,
  },
  {
    name: "GuidesLocal",
    component: GuidesLocal,
  },
  {
    name: "GuidesOnline",
    component: GuidesOnline,
  },

  {
    name: "GuideVideos",
    component: GuideVideos,
  },
  {
    name: "BirdsEyeView",
    component: BirdsEyeView,
  },
];
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import BottomTabs from "./tabs";

// create stack
const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: COLORS.BLUE,
        animation: "slide_from_right",
      }}
    >
      {screens.map((x, i) => {
        return (
          <Stack.Screen
            name={x.name}
            component={x.component}
            key={i}
            options={x.options}
          />
        );
      })}
    </Stack.Navigator>
  );
}
