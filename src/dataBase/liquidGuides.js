/**
 * @jest-environment node
 */
import { DateTime } from "luxon";

/////////////////////////////////

// Firebase version modular
import { getApps, initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

import {
  signInWithEmailAndPassword,
  sendSignInLinkToEmail,
  signInAnonymously,
  createUserWithEmailAndPassword,
  getAuth,
  deleteUser,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
} from "firebase/auth";

import {
  getFirestore,
  runTransaction,
  transaction,
  collection,
  query,
  where,
  doc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  setDoc,
  writeBatch as WriteBatch,
} from "firebase/firestore";
import { getStorage, ref, deleteObject } from "firebase/storage";
//////////

////////////////////Web/////////////////////
// // Firebase version compat
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/database";
import "firebase/compat/firestore";
import "firebase/compat/functions";
import "firebase/compat/storage";
////import ReactGA from "react-ga";
//import ReactGA from "react-ga4";
////////////////////////////////////////////

// YellowBox.ignoreWarnings([
//   "Setting a timer for a long period of time", // TODO: Remove when fixed
// ]);
//console.disableYellowBox = true;
//LogBox.ignoreLogs(["Setting a timer for a long period of time"]);
// Optionally import the services that you want to use
//import "firebase/auth";
//import "firebase/database";
//import "firebase/firestore";
//import "firebase/functions";
//import "firebase/storage";

// Initialize Firebase for AndiamoPlaces
const firebaseConfig = {
  apiKey: "AIzaSyClEXGdfie0SJWyJNuj0gkPHZidmVPhr8g",
  authDomain: "liquidguides-2ce60.firebaseapp.com",
  databaseURL: "https://liquidguides-2ce60.firebaseio.com",
  projectId: "liquidguides-2ce60",
  storageBucket: "liquidguides-2ce60.appspot.com",
  messagingSenderId: "146934822866",
  appId: "1:146934822866:web:242e8852b05ea7bbb6fa0b",
  measurementId: "G-93YRF595B3",
};

//Initialize Firebase for AndiamoPlacesBeta
// const firebaseConfig = {
//   apiKey: "AIzaSyDB1ETZlgteqZWPrzKpcrS5YhRpC4O07Ww",
//   authDomain: "andiamoplacesbeta.firebaseapp.com",
//   projectId: "andiamoplacesbeta",
//   storageBucket: "andiamoplacesbeta.appspot.com",
//   messagingSenderId: "50505181356",
//   appId: "1:50505181356:web:34c6c2dadcc7870f811709",
//   measurementId: "G-52R0ENER5Z",
// };

let firebaseApp = null;
let db = null;
let analytics = null;
let auth = null;
let storage = null;

if (!firebase.apps.length) {
  // const app = firebase.initializeApp(firebaseConfig);
  const fireApp = firebase.initializeApp(firebaseConfig);

  firebase.firestore();
  firebase.functions();
  //firebase.auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL);
  // initializeAuth(fireApp, {
  //   persistence: getReactNativePersistence(AsyncStorage),
  // });
  const auth = initializeAuth(fireApp, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage),
  });
}

if (!getApps.length) {
  firebaseApp = initializeApp(firebaseConfig);
  storage = getStorage(firebaseApp);
  // Initialize Cloud Firestore and get a reference to the service
  db = getFirestore(firebaseApp);
  if (typeof window !== "undefined") {
    if ("measurementId" in firebaseConfig) {
      //getAnalytics();
      //analytics = getAnalytics(firebaseApp);
    }
  }
}

export default class DataBase {
  static onAuthStateChangedMethod = (callback) => {
    console.log("onAuthStateChangedMethod");
    auth = getAuth(firebaseApp);
    onAuthStateChanged(auth, (user) => {
      callback(user);
    });
  };

  // static getStorage = () => {
  //   return storage;
  // };

  static SignUp = (email, password, callback) => {
    console.log("SignUp");
    try {
      const auth = getAuth();
      createUserWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
          callback({ pass: true, res: userCredential });
        })
        .catch((error) => {
          callback({ pass: false, res: error.message });
        });
    } catch (error) {
      console.log("SignUp error");
      callback({ pass: false, res: error.message });
    }
  };

  static SignUpWithLink = (email, callback) => {
    console.log("SignUpWithLink");
    try {
      const actionCodeSettings = {
        // URL you want to redirect back to. The domain (www.example.com) for this
        // URL must be in the authorized domains list in the Firebase Console.
        url: "https://andiamotravelapp.page.link/register",
        // This must be true.
        handleCodeInApp: true,
        iOS: {
          bundleId: "com.andiamoplaces.andiamotravelapp",
        },
        android: {
          packageName: "com.andiamoplaces.andiamotravelapp",
          installApp: true,
          minimumVersion: "1.0.0",
        },
        //dynamicLinkDomain: "example.page.link",
      };
      const auth = getAuth();
      sendSignInLinkToEmail(auth, email, actionCodeSettings)
        .then(() => {
          callback({ pass: true, res: true });
          // ...
        })
        .catch((error) => {
          callback({ pass: false, res: error });
        });
    } catch (error) {
      console.log("SignUp error");
      callback({ pass: false, res: error });
    }
  };

  static Login = (email, password, callback) => {
    console.log("Login");
    try {
      const auth = getAuth();
      signInWithEmailAndPassword(auth, email, password)
        .then((res) => {
          console.log("Login success");
          callback({ pass: true, res: res });
        })
        .catch((error) => {
          console.log("Login failed");
          callback({ pass: false, res: error });
        });
    } catch (error) {
      console.log("Login error");
      callback({ pass: false, res: error });
    }
  };

  static DeleteAuthUser = (callback) => {
    console.log("DeleteAuthUser");
    try {
      const auth = getAuth();
      const user = auth.currentUser;

      deleteUser(user)
        .then(() => {
          console.log("DeleteAuthUser success:");
          callback({ pass: true, error: "" });
        })
        .catch((error) => {
          console.log("DeleteAuthUser failed:", error.message);
          callback({ pass: false, error: error.message });
        });
    } catch (error) {
      console.log("DeleteAuthUser error:", error.message);
      callback({ pass: false, error: error.message });
    }
  };

  static AnonymousLogin = (callback) => {
    console.log("AnonymousLogin");
    try {
      const auth = getAuth();
      signInAnonymously(auth)
        .then((res) => {
          console.log("AnonymousLogin success");
          callback({ pass: true, res: res });
        })
        .catch((error) => {
          console.log("AnonymousLogin failed", error.message);
          callback({ pass: false, res: error });
        });
    } catch (error) {
      console.log("AnonymousLogin error", error.message);
      callback({ pass: false, res: error });
    }
  };

  static Logout = (callback) => {
    console.log("Logout");
    try {
      const auth = getAuth();
      signOut(auth).then(
        function () {
          console.log("Logout success");
          callback({ pass: true, res: true });
        },
        function (error) {
          console.log("Logout failed");
          callback({ pass: false, res: error });
        }
      );
    } catch (error) {
      console.log("Logout error", error.message);
      callback({ pass: false, res: error });
    }
  };

  static forgotPassword = (Email, callback) => {
    console.log("forgotPassword");
    try {
      const auth = getAuth();
      sendPasswordResetEmail(auth, Email)
        .then(function () {
          callback(true);
        })
        .catch(function (error) {
          console.log("forgotPassword failed: ", error.message);
          callback(error);
        });
    } catch (error) {
      console.log("forgotPassword error: ", error.message);
      callback(error);
    }
  };

  static readSettings = async (callback) => {
    console.log("readSettings");
    try {
      const docRef = doc(db, "settings", "settings");
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        console.log("readSettings success");
        callback({ pass: true, res: docSnap.data() });
      } else {
        console.log("readSettings failed");
        callback({ pass: false, res: null });
      }
    } catch (e) {
      console.log("readSettings failed: ", e.message);
      callback({ pass: false, res: e });
    }
  };

  static readUser = async (user_id, callback) => {
    console.log("readUser", uid);
    try {
      var ownerDoc = null;
      let q = query(collection(db, "users"), where("uid", "==", user_id));
      let querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        console.log("readUser failed");
        callback({ pass: false, res: "No user found" });
      } else {
        ownerDoc = querySnapshot.docs[0].data();
        console.log("readUser success");
        callback({ pass: true, res: ownerDoc });
      }

      // const docRef = doc(db, "users", user_id);
      // const docSnap = await getDoc(docRef);

      // if (docSnap.exists()) {
      //   console.log("readUser success");
      //   callback({ pass: true, res: docSnap.data() });
      // } else {
      //   console.log("readUser failed");
      //   callback({ pass: false, res: "No user found" });
      // }
    } catch (e) {
      console.log("readUser error: ", e.message);
      callback({ pass: false, res: e });
    }
  };

  // static findUserByUIDxx = async (uid, callback) => {
  //   console.log("findUserByUID");
  //   try {
  //     const docRef = doc(db, "users", uid);
  //     const docSnap = await getDoc(docRef);
  //     if (docSnap.exists()) {
  //       console.log("findUserByUID user found");
  //       callback({ pass: true, res: docSnap.data() });
  //     } else {
  //       console.log("findUserByUID no user found!");
  //       callback({ pass: false, res: "No user found" });
  //     }
  //   } catch (e) {
  //     console.log("findUserByUID error: ", e.message);
  //     callback({ pass: false, res: e });
  //   }
  // };

  static findUserByUID = async (uid, callback) => {
    console.log("findUserByEmail");
    try {
      const q = query(collection(db, "users"), where("uid", "==", uid));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        console.log("findUserByUID failed");
        callback({ pass: false, res: "No user found" });
        // return;
      } else {
        var doc = querySnapshot.docs[0];
        console.log("findUserByUID success");
        callback({ pass: true, res: doc.data() });
        // return;r
      }
    } catch (error) {
      console.log("findUserByUID error:", error.message);
      callback({ pass: false, res: error, doc_id: null });
    }
  };

  static findUserByFBID = async (fb_id, callback) => {
    console.log("findUserByFBID");
    try {
      const q = query(collection(db, "users"), where("fb_id", "==", fb_id));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        callback({ pass: false, res: "No user found", doc_id: null });
        // return;
      } else {
        var doc = querySnapshot.docs[0];
        //console.log("findUserByFBID doc", doc);
        callback({ pass: true, res: doc.data(), doc_id: doc.id });
        // return;
      }
    } catch (error) {
      console.log("Error finding User By FB ID:", error.message);
      callback({ pass: false, res: error, doc_id: null });
    }
  };

  static findUserByEmail = async (email, callback) => {
    console.log("findUserByEmail");
    try {
      const q = query(collection(db, "users"), where("email", "==", email));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        console.log("findUserByEmail failed");
        callback({ pass: false, res: "No user found", doc_id: null });
        // return;
      } else {
        var doc = querySnapshot.docs[0];
        console.log("findUserByEmail success");
        callback({ pass: true, res: doc.data(), doc_id: doc.id });
        // return;
      }
    } catch (error) {
      console.log("findUserByEmail error:", error.message);
      callback({ pass: false, res: error, doc_id: null });
    }
  };

  static getAllUsers = async (callback) => {
    console.log("getAllUsers");
    try {
      const querySnapshot = await getDocs(
        collection(db, "users", limit(10000))
      );
      callback({ pass: true, res: querySnapshot });
    } catch (e) {
      console.log("Error getting users: ", e.message);
      callback({ pass: false, res: error });
      callback(null);
    }
  };

  static updateUser = async (_user, user_id, callback) => {
    console.log("updateUser");
    try {
      if (_user == null || user_id == null)
        callback({ pass: false, res: "user is null" });
      var user = JSON.parse(JSON.stringify(_user));
      user.modify_date = DateTime.now().toISO({ zone: "utc" });

      let uid = null;
      let q = query(collection(db, "users"), where("uid", "==", user_id));
      let querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        console.log("DeleteUser failed, no user found");
        callback({ pass: false, res: "No user found" });
      } else {
        uid = querySnapshot.docs[0].id;
        console.log("DeleteUser found user id");
      }

      const docRef = doc(db, "users", uid);
      updateDoc(docRef, user)
        .then((docRef) => {
          console.log("updateUser success");
          callback({ pass: true, res: user_id });
        })
        .catch((error) => {
          console.log("updateUser error", error.message);
          callback({ pass: false, res: error.message });
        });
    } catch (error) {
      console.log("updateUser error 2", error.message);
      callback({ pass: false, res: error.message });
    }
  };

  static DeleteUser = async (user_id, callback) => {
    console.log("DeleteUser");
    if (user_id == null) {
      console.log("DeleteUser failed, user is null");
      callback({ pass: false, res: "user is null" });
      return;
    }
    try {
      let uid = null;
      let q = query(collection(db, "users"), where("uid", "==", user_id));
      let querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        console.log("DeleteUser failed, no user found");
        callback({ pass: false, res: "No user found" });
      } else {
        uid = querySnapshot.docs[0].id;
        console.log("DeleteUser found user id");
      }

      const docRef = doc(db, "users", uid);
      deleteDoc(docRef)
        .then(() => {
          console.log("DeleteUser success");
          callback({ pass: true, res: user_id });
        })
        .catch(function (error) {
          console.log("DeleteUser failed");
          callback({ pass: false, res: error });
        });
    } catch (error) {
      console.log("DeleteUser error:", error.message);
      callback({ pass: false, res: error });
    }
  };

  static addUser = (_user, callback) => {
    console.log("addUser");
    //console.log("user", _user);
    try {
      var user = JSON.parse(JSON.stringify(_user));
      user.create_date = DateTime.now().toISO({ zone: "utc" });
      user.modify_date = DateTime.now().toISO({ zone: "utc" });

      addDoc(collection(db, "users"), user)
        .then((docRef) => {
          console.log("addUser success");
          callback({ pass: true, res: docRef.id });
        })
        .catch((error) => {
          console.log("addUser failed", error.message);
          callback({ pass: false, res: error });
        });
    } catch (error) {
      console.log("addUser error:", error.message);
      callback({ pass: false, res: error });
    }
  };

  static getUserImages = async (uid, callback) => {
    console.log("getUserImages");
    try {
      let images = [];
      const q = query(collection(db, "images"), where("user_id", "==", uid));
      const querySnapshot = await getDocs(q);
      querySnapshot.forEach(function (doc) {
        images.push({ id: doc.id, data: doc.data() });
      });
      console.log("getUserImages passed");
      callback({ pass: true, res: images });
    } catch (e) {
      console.log("getUserImages error: ", e.message);
      callback({ pass: false, res: e.message });
    }
  };

  static deleteFromStorage = (storageURLs, callback) => {
    console.log("deleteFromStorage");
    try {
      if (storageURLs.length === 0) {
        callback({ pass: true, error: "" });
        return;
      }
      let error_flag = false;
      var storage = getStorage();
      for (let i = 0; i < storageURLs.length && !error_flag; i++) {
        //var desertRef = refFromURL(storage, storageURLs[i]);
        const desertRef = ref(storage, storageURLs[i]);
        deleteObject(desertRef)
          .then(function () {
            if (i === storageURLs.length - 1)
              callback({ pass: true, error: "" });
          })
          .catch(function (error) {
            //console.log("Error deleting image", error.message);
            //Alert.alert("Error Cancelling Account, check internet and try again");
            error_flag = true;
            callback({ pass: false, error: error });
            return;
          });
      }
    } catch (e) {
      console.log("deleteFromStorage error: ", e.message);
      callback({ pass: false, error: e.message });
    }
  };

  static addImage = async (image_meta, callback) => {
    console.log("addImage");
    try {
      addDoc(collection(db, "images"), image_meta)
        .then((docRef) => {
          console.log("addImage success");
          callback({ pass: true, res: docRef.id });
        })
        .catch((error) => {
          console.log("addImage error 1:", error.message);
          callback({ pass: false, res: error });
        });
    } catch (error) {
      console.log("addImage error 2:", error.message);
      callback({ pass: false, res: error });
    }
  };

  static updateImage = async (image_id, image_meta, callback) => {
    console.log("updateImage");
    try {
      const docRef = doc(db, "images", image_id);
      updateDoc(docRef, image_meta)
        .then(() => {
          console.log("updateImage success");
          if (callback !== null)
            callback({
              pass: true,
              image_id: image_id,
              image_meta: image_meta,
            });
        })
        .catch((error) => {
          console.log("updateImage failed", error.message);
          if (callback !== null) callback({ pass: false, res: error });
        });

      // const docRefImage = doc(db, "images", image_id);
      // updateDoc(docRefImage, image_meta)
      //   .then(() => {
      //     if (callback !== null) callback({ pass: true, image_id: image_id, image_meta: image_meta });
      //   })
      //   .catch(function (error) {
      //     console.log("Error updating user image in Firebase:", error.message);
      //     if (callback !== null) callback({ pass: false, res: error });
      //   });
    } catch (error) {
      console.log("updateImage error:", error.message);
      if (callback !== null) callback({ pass: false, res: error });
    }
  };

  static deleteImage = async (image_id, callback) => {
    console.log("deleteImage");
    try {
      const docRef = doc(db, "images", image_id);
      deleteDoc(docRef)
        .then(function () {
          console.log("deleteImage success");
          if (callback !== null) callback({ pass: true, res: image_id });
        })
        .catch(function (error) {
          console.error("deleteImage failed: ", error.message);
          if (callback !== null) callback({ pass: false, res: error });
        });
    } catch (error) {
      console.error("deleteImage failed: ", error.message);
      if (callback !== null) callback({ pass: false, res: error });
    }
  };

  static deleteImageMeta = (ids, callback) => {
    console.log("deleteImageMeta");
    try {
      if (ids.length === 0) {
        callback({ pass: true, error: "" });
        return;
      }
      let error_flag = false;
      for (let i = 0; i < ids.length && !error_flag; i++) {
        deleteDoc(doc(db, "images", ids[i]))
          .then(function () {
            if (i === ids.length - 1) callback({ pass: true, error: "" });
          })
          .catch(function (error) {
            error_flag = true;
            console.error("deleteImageMeta: ", error.message);
            callback({ pass: false, error: error.message });
            return;
          });
      }
    } catch (error) {
      console.error("deleteImageMeta error: ", error.message);
      callback({ pass: false, res: error });
    }
  };

  deleteFileFromStorage = (file_name, callback1, callback2) => {
    console.log("deleteFileFromStorage");
    try {
      var storage = getStorage();
      // var ref_m = ref(storage, `${folder_path}${name_m}`);
      //const storageRef = firebase.storage().ref();
      //var desertRef = refFromURL(storage, this._selected_file.url);
      const desertRef = ref(storage, this._selected_file.url);
      deleteObject(desertRef)
        .then(function () { 
          callback1(file_name, callback2);
        })
        .catch(function (error) {
          console.log("Error deleting storage file", error.message);
          callback1(null, null);
        });
    } catch (error) {
      console.error("deleteFileFromStorage failed: ", error.message);
      callback1(null, null);
    }
  };

  static updateGuideData = (guide_data, guide_data_id, uid, callback) => {
    console.log("updateGuideData");
    try {
      const _data = {
        data: JSON.stringify(guide_data),
        user_id: uid,
      };

      setDoc(doc(db, "guide_data", guide_data_id), _data)
        .then(() => {
          console.log("updateGuideData success");
          callback({ pass: true, res: true });
        })
        .catch(function (error) {
          console.log("updateGuideData failed", error.message);
          callback({ pass: false, res: error });
        });
    } catch (error) {
      console.log("updateGuideData failed", error.message);
      callback({ pass: false, res: error });
    }
  };

  static updateGuideInfo = (
    guide_id,
    guide_info,
    guide_info_id,
    user_id,
    callback
  ) => {
    console.log("updateGuideInfo");
    try {
      guide_info.user_id = user_id;
      guide_info.guide_id = guide_id;
      guide_info.mod = DateTime.now().toISO({ zone: "utc" });

      delete guide_info.start_date;
      delete guide_info.end_date;
      delete guide_info.ratings;
      delete guide_info.price;
      delete guide_info.shared;
      delete guide_info.group_read;
      delete guide_info.group_copy;
      delete guide_info.group_modify;
      delete guide_info.categories;

      setDoc(doc(db, "guide_info", guide_info_id), guide_info)
        .then(() => {
          console.log("updateGuideInfo success");
          callback({ pass: true, res: true });
        })
        .catch(function (error) {
          console.log("updateGuideInfo error", error.message);
          callback({ pass: false, res: error });
        });
    } catch (error) {
      console.log("updateGuideInfo error", error.message);
      callback({ pass: false, res: error });
    }
  };

  static addGuideInfo = (guide_info, guide_id, user_info, callback) => {
    console.log("addGuideInfo");
    guide_info.user_id = user_info.uid;
    guide_info.owner_name = `${user_info.first_name} ${user_info.last_name}`;
    guide_info.guide_id = guide_id;
    guide_info.mod = DateTime.now().toISO({ zone: "utc" });
    guide_info.num_ratings = 0;

    // delete guide_info.start_date;
    // delete guide_info.end_date;
    // delete guide_info.ratings;
    // delete guide_info.price;
    // delete guide_info.shared;
    // delete guide_info.group_read;
    // delete guide_info.group_copy;
    // delete guide_info.group_modify;
    // delete guide_info.categories;

    //console.log("addGuideInfo", guide_info);
    //console.log("_info", _info);

    addDoc(doc(db, "guide_info"), guide_info)
      .then((docRef) => {
        callback({ pass: true, res: docRef.id });
      })
      .catch((error) => {
        callback({ pass: false, res: error });
      });
  };

  static copyGuideInfo = (guide_info, guide_id, user_info, callback) => {
    console.log("copyGuideInfo");
    guide_info.access = [user_info.uid];
    guide_info.guide_name = guide_info.guide_name + "_C";
    this.addGuideInfo(guide_info, guide_id, user_info, callback);
  };

  static addGuideData = (guide_data, callback) => {
    console.log("addGuideData");
    db = getFirestore(firebaseApp);
    //console.log("guide_data", guide_data);
    const _data = {
      data: JSON.stringify(guide_data),
      user_id: guide_data.user_id,
    };
    addDoc(doc(db, "guide_data"), _data)
      .then((docRef) => {
        callback({ pass: true, res: docRef.id });
      })
      .catch((error) => {
        callback({ pass: false, res: error });
      });
  };

  static batchedWriteGuide = (
    _guide_data,
    _guide_id,
    _guide_info_id,
    user_info,
    type,
    callback,
    to_guide_id,
    to_guide_info_id
  ) => {
    try {
      console.log(
        "batchedWriteGuide",
        guide_id,
        guide_info_id,
        user_info,
        type,
        to_guide_id,
        to_guide_info_id
      );
      var guide_data = JSON.parse(JSON.stringify(_guide_data));
      var guide_id = JSON.parse(JSON.stringify(_guide_id));
      var guide_info_id = JSON.parse(JSON.stringify(_guide_info_id));
      if (
        to_guide_id != null &&
        typeof to_guide_id != "undefined" &&
        to_guide_info_id != null &&
        typeof to_guide_info_id != "undefined" &&
        type == "overwrite"
      ) {
        guide_id = to_guide_id;
        guide_info_id = to_guide_info_id;
      }
      var guide_info = guide_data.attributes;
      console.log("guide_info access:", guide_info.access);
      console.log("guide_info type:", guide_info.type);
      if (type === "new") {
        guide_data.creator_id = user_info.uid;
        guide_info.creator_id = user_info.uid;
      }
      const _data = {
        data: JSON.stringify(guide_data),
      };
      if (type === "copy" || type === "new") _data.user_id = guide_info.user_id;

      //console.log("batchedWriteGuide 1");
      // Prepare batch
      var db = firebase.firestore();
      var batch = db.batch();
      var guide_data_ref = null;
      let guide_id_to_log = "";
      if (type === "modify" || type === "overwrite") {
        guide_data_ref = db.collection("guide_data").doc(guide_id);
        batch.update(guide_data_ref, _data);
        guide_id_to_log = guide_id;
      } else {
        guide_data_ref = db.collection("guide_data").doc();
        batch.set(guide_data_ref, _data);
        guide_id_to_log = guide_data_ref.id;
      }

      //console.log("batchedWriteGuide 2");
      guide_info.mod = DateTime.now().toISO({ zone: "utc" });
      if (type === "copy") guide_info.guide_name = guide_info.guide_name + "_C";
      if (type === "copy" || type === "new") {
        //guide_data.user_id = user_info.uid;
        guide_info.user_id = user_info.uid;
        guide_info.owner_name = `${user_info.first_name} ${user_info.last_name}`;
        guide_info.guide_id = guide_data_ref.id;
        guide_info.access = [user_info.uid];
        guide_info.created = guide_info.mod;
        guide_info.read = guide_info.mod;
        guide_info.copy = guide_info.mod;
        guide_info.rating = 0;
        guide_info.num_ratings = 0;
        guide_info.times_read = 0;
        guide_info.times_copied = 0;
        guide_info.type = "";
      }
      if (type !== "copy" && type !== "new") {
        delete guide_info.rating;
        delete guide_info.created;
        delete guide_info.read;
        delete guide_info.copy;
        delete guide_info.num_ratings;
        delete guide_info.times_read;
        delete guide_info.times_copied;
      }
      if (type === "overwrite") {
        delete guide_info.access;
        delete guide_info.guide_id;
        delete guide_info.owner_name;
        delete guide_info.user_id;
      }
      //guide_info.locked_until = DateTime.now().toISO({ zone: "utc" });

      delete guide_info.categories;
      delete guide_info.start_date;
      delete guide_info.end_date;
      delete guide_info.ratings;
      delete guide_info.price;
      delete guide_info.shared;
      delete guide_info.group_read;
      delete guide_info.group_copy;
      delete guide_info.group_modify;

      //console.log("guide_info end:", guide_info);
      var guide_info_ref = null;
      if (type === "modify" || type === "overwrite") {
        guide_info_ref = db.collection("guide_info").doc(guide_info_id);
        batch.update(guide_info_ref, { ...guide_info });
      } else {
        guide_info_ref = db.collection("guide_info").doc();
        batch.set(guide_info_ref, { ...guide_info });
      }
      //console.log("batchedWriteGuide 4");
      // Commit the batch

      ///////////////////////////Mobile//////////////////
      // let tracking_id = Platform.OS === "ios" ? "UA-252264346-3" : "UA-252264346-2";
      // const analytics = new Analytics(tracking_id);
      // analytics
      //   .event(new Event("Guide Access", `Guide ${type}`, guide_id_to_log, 0))
      //   .then(() => console.log("success"))
      //   .catch((e) => console.log(e.message));
      /////////////////////////////////////////////

      /////////////////Web///////////////////
      // ReactGA.event({
      //   category: "Guide Access",
      //   action: `Guide ${type}`,
      //   label: guide_id_to_log,
      // });
      ///////////////////////////////////////////////
      batch
        .commit()
        .then(() => {
          console.log("batchedWriteGuide 5");
          callback({
            pass: true,
            new_doc_ref: guide_data_ref,
            new_info_ref: guide_info_ref,
          });
        })
        .catch((error) => {
          console.log("batchedWriteGuide error", error.message);
          callback({
            pass: false,
            new_doc_ref: null,
            new_info_ref: null,
            error: error,
          });
        });
    } catch (error) {
      console.log("batchedWriteGuide error", error.message);
      callback({
        pass: false,
        new_doc_ref: null,
        new_info_ref: null,
        error: error,
      });
    }
  };

  static batchedWriteGuideModular = async (
    _guide_data,
    _guide_id,
    _guide_info_id,
    user_info,
    type,
    callback,
    to_guide_id,
    to_guide_info_id
  ) => {
    console.log("batchedWriteGuide");
    try {
      //console.log("batchedWriteGuide", guide_id, guide_info_id, user_info, type);
      var guide_data = JSON.parse(JSON.stringify(_guide_data));
      var guide_id = JSON.parse(JSON.stringify(_guide_id));
      var guide_info_id = JSON.parse(JSON.stringify(_guide_info_id));
      if (
        to_guide_id != null &&
        to_guide_info_id != null &&
        type == "overwrite"
      ) {
        guide_id = to_guide_id;
        guide_info_id = to_guide_info_id;
      }
      var guide_info = guide_data.attributes;
      console.log("guide_info access:", guide_info.access);
      console.log("guide_info type:", guide_info.type);
      if (type === "new") {
        guide_data.creator_id = user_info.uid;
        guide_info.creator_id = user_info.uid;
      }
      const _data = {
        data: JSON.stringify(guide_data),
      };
      if (type === "copy" || type === "new") _data.user_id = guide_info.user_id;

      // Prepare batch
      var _batch = WriteBatch(db);
      var guide_data_ref = null;
      let guide_id_to_log = "";
      if (type === "modify" || type === "overwrite") {
        guide_data_ref = doc(db, "guide_data", guide_id);
        _batch.update(guide_data_ref, _data);
        guide_id_to_log = guide_id;
      } else {
        guide_data_ref = collection(db, "guide_data");
        _batch.set(guide_data_ref, _data);
        guide_id_to_log = guide_data_ref.id;
      }

      //console.log("batchedWriteGuide 2");
      guide_info.mod = DateTime.now().toISO({ zone: "utc" });
      if (type === "copy") guide_info.guide_name = guide_info.guide_name + "_C";
      if (type === "copy" || type === "new") {
        //guide_data.user_id = user_info.uid;
        guide_info.user_id = user_info.uid;
        guide_info.owner_name = `${user_info.first_name} ${user_info.last_name}`;
        guide_info.guide_id = guide_data_ref.id;
        guide_info.access = [user_info.uid];
        guide_info.created = guide_info.mod;
        guide_info.read = guide_info.mod;
        guide_info.copy = guide_info.mod;
        guide_info.rating = 0;
        guide_info.num_ratings = 0;
        guide_info.times_read = 0;
        guide_info.times_copied = 0;
        guide_info.type = "";
      }
      if (type !== "copy" && type !== "new") {
        delete guide_info.rating;
        delete guide_info.created;
        delete guide_info.read;
        delete guide_info.copy;
        delete guide_info.num_ratings;
        delete guide_info.times_read;
        delete guide_info.times_copied;
      }
      if (type === "overwrite") {
        delete guide_info.access;
        delete guide_info.guide_id;
        delete guide_info.owner_name;
        delete guide_info.user_id;
      }
      //guide_info.locked_until = DateTime.now().toISO({ zone: "utc" });

      delete guide_info.categories;
      delete guide_info.start_date;
      delete guide_info.end_date;
      delete guide_info.ratings;
      delete guide_info.price;
      delete guide_info.shared;
      delete guide_info.group_read;
      delete guide_info.group_copy;
      delete guide_info.group_modify;

      //console.log("guide_info end:", guide_info);
      var guide_info_ref = null;
      if (type === "modify" || type === "overwrite") {
        guide_info_ref = doc(db, "guide_info", guide_info_id);
        _batch.update(guide_info_ref, { ...guide_info });
      } else {
        guide_info_ref = collection(db, "guide_info");
        _batch.set(guide_info_ref, { ...guide_info });
      }
      //console.log("batchedWriteGuide 4");
      // Commit the batch

      ///////////////////////////Mobile//////////////////
      // let tracking_id = Platform.OS === "ios" ? "UA-252264346-3" : "UA-252264346-2";
      // const analytics = new Analytics(tracking_id);
      // analytics
      //   .event(new Event("Guide Access", `Guide ${type}`, guide_id_to_log, 0))
      //   .then(() => console.log("success"))
      //   .catch((e) => console.log(e.message));
      /////////////////////////////////////////////

      /////////////////Web///////////////////
      // ReactGA.event({
      //   category: "Guide Access",
      //   action: `Guide ${type}`,
      //   label: guide_id_to_log,
      // });
      ///////////////////////////////////////////////
      await _batch.commit();
      console.log("batchedWriteGuide success");
      callback({
        pass: true,
        new_doc_ref: guide_data_ref,
        new_info_ref: guide_info_ref,
      });
    } catch (error) {
      console.log("batchedWriteGuide error:", error.message);
      callback({
        pass: false,
        new_doc_ref: null,
        new_info_ref: null,
        error: error,
      });
    }
  };

  static batchedWriteGuideNonAtomic = async (
    _guide_data,
    _guide_id,
    _guide_info_id,
    user_info,
    type,
    callback,
    to_guide_id,
    to_guide_info_id
  ) => {
    console.log("batchedWriteGuide");
    try {
      //console.log("batchedWriteGuide", guide_id, guide_info_id, user_info, type);
      var guide_data = JSON.parse(JSON.stringify(_guide_data));
      var guide_id = JSON.parse(JSON.stringify(_guide_id));
      var guide_info_id = JSON.parse(JSON.stringify(_guide_info_id));
      if (
        to_guide_id != null &&
        to_guide_info_id != null &&
        type == "overwrite"
      ) {
        guide_id = to_guide_id;
        guide_info_id = to_guide_info_id;
      }
      var guide_info = guide_data.attributes;
      console.log("guide_info access:", guide_info.access);
      console.log("guide_info type:", guide_info.type);
      if (type === "new") {
        guide_data.creator_id = user_info.uid;
        guide_info.creator_id = user_info.uid;
      }
      const _data = {
        data: JSON.stringify(guide_data),
      };
      if (type === "copy" || type === "new") _data.user_id = guide_info.user_id;

      // Prepare transaction
      var guide_data_ref = null;
      var guide_info_ref = null;
      //await runTransaction(db, async (transaction) => {
      //var batch = batch(db);
      let guide_id_to_log = "";
      //console.log("runTransaction1");
      if (type === "modify" || type === "overwrite") {
        //guide_data_ref = doc(db, "guide_data", guide_id);
        //const docRef = doc(db, "guide_data", guide_id);
        //guide_data_ref = await updateDoc(docRef, user);

        console.log("update guide data");
        updateDoc(doc(db, "guide_data", guide_id), _data)
          .then((docRef) => {
            guide_data_ref = docRef;
            console.log("update guide data success");
          })
          .catch((error) => {
            console.log("update guide data error", error.message);
            callback({
              pass: false,
              new_doc_ref: null,
              new_info_ref: null,
              error: error,
            });
            return;
          });

        //guide_data_ref = await transaction.update(doc(db, "guide_data", guide_id), _data);
        guide_id_to_log = guide_id;
      } else {
        //guide_data_ref = collection(db, "guide_data");
        //console.log("runTransaction1A");
        //guide_data_ref = await transaction.set(collection(db, "guide_data"), _data);
        //console.log("runTransaction2", guide_data_ref.id);
        //guide_data_ref = await addDoc(collection(db, "guide_data"), _data);

        console.log("add guide data");
        addDoc(collection(db, "guide_data"), _data)
          .then((docRef) => {
            guide_data_ref = docRef;
            guide_id_to_log = guide_data_ref.id;
            console.log("add guide data success");
          })
          .catch((error) => {
            console.log("add guide data failed", error.message);
            callback({
              pass: false,
              new_doc_ref: null,
              new_info_ref: null,
              error: error,
            });
            return;
          });
      }
      //console.log("batchedWriteGuide 2");
      guide_info.mod = DateTime.now().toISO({ zone: "utc" });
      if (type === "copy") guide_info.guide_name = guide_info.guide_name + "_C";
      if (type === "copy" || type === "new") {
        //guide_data.user_id = user_info.uid;
        guide_info.user_id = user_info.uid;
        guide_info.owner_name = `${user_info.first_name} ${user_info.last_name}`;
        guide_info.guide_id = guide_data_ref.id;
        guide_info.access = [user_info.uid];
        guide_info.created = guide_info.mod;
        guide_info.read = guide_info.mod;
        guide_info.copy = guide_info.mod;
        guide_info.rating = 0;
        guide_info.num_ratings = 0;
        guide_info.times_read = 0;
        guide_info.times_copied = 0;
        guide_info.type = "";
      }
      if (type !== "copy" && type !== "new") {
        delete guide_info.rating;
        delete guide_info.created;
        delete guide_info.read;
        delete guide_info.copy;
        delete guide_info.num_ratings;
        delete guide_info.times_read;
        delete guide_info.times_copied;
      }
      if (type === "overwrite") {
        delete guide_info.access;
        delete guide_info.guide_id;
        delete guide_info.owner_name;
        delete guide_info.user_id;
      }
      //guide_info.locked_until = DateTime.now().toISO({ zone: "utc" });

      delete guide_info.categories;
      delete guide_info.start_date;
      delete guide_info.end_date;
      delete guide_info.ratings;
      delete guide_info.price;
      delete guide_info.shared;
      delete guide_info.group_read;
      delete guide_info.group_copy;
      delete guide_info.group_modify;

      console.log("runTransaction3");
      //console.log("guide_info end:", guide_info);
      if (type === "modify" || type === "overwrite") {
        //guide_info_ref = doc(db, "guide_info", guide_info_id);
        //guide_info_ref = await transaction.update(doc(db, "guide_info", guide_info_id), { ...guide_info });
        //guide_info_ref = await updateDoc(doc(db, "guide_info", guide_info_id), { ...guide_info });

        console.log("update guide info");
        updateDoc(doc(db, "guide_info", guide_info_id), { ...guide_info })
          .then((docRef) => {
            guide_info_ref = docRef;
            console.log("update guide info success");
          })
          .catch((error) => {
            console.log("update guide data info", error.message);
            callback({
              pass: false,
              new_doc_ref: null,
              new_info_ref: null,
              error: error,
            });
            return;
          });
      } else {
        //guide_info_ref = collection(db, "guide_info");
        //guide_info_ref = await transaction.set(db.collection("guide_info"), { ...guide_info });
        //guide_info_ref = await addDoc(db.collection("guide_info"), { ...guide_info });

        console.log("add guide data info");
        addDoc(collection(db, "guide_info"), { ...guide_info })
          .then((docRef) => {
            guide_data_ref = docRef;
            console.log("add guide info success");
          })
          .catch((error) => {
            console.log("add guide info failed", error.message);
            callback({
              pass: false,
              new_doc_ref: null,
              new_info_ref: null,
              error: error,
            });
            return;
          });

        //console.log("runTransaction4");
      }
      //console.log("batchedWriteGuide 4");
      // Commit the batch

      ///////////////////////////Mobile//////////////////
      // let tracking_id = Platform.OS === "ios" ? "UA-252264346-3" : "UA-252264346-2";
      // const analytics = new Analytics(tracking_id);
      // analytics
      //   .event(new Event("Guide Access", `Guide ${type}`, guide_id_to_log, 0))
      //   .then(() => console.log("success"))
      //   .catch((e) => console.log(e.message));
      /////////////////////////////////////////////

      /////////////////Web///////////////////
      // ReactGA.event({
      //   category: "Guide Access",
      //   action: `Guide ${type}`,
      //   label: guide_id_to_log,
      // });
      ///////////////////////////////////////////////
      //});
      console.log("batchedWriteGuide success");
      callback({
        pass: true,
        new_doc_ref: guide_data_ref,
        new_info_ref: guide_info_ref,
      });
    } catch (error) {
      console.log("batchedWriteGuide error:", error.message);
      callback({
        pass: false,
        new_doc_ref: null,
        new_info_ref: null,
        error: error,
      });
    }
  };

  static batchedWriteGuideNonAtomic2 = async (
    _guide_data,
    _guide_id,
    _guide_info_id,
    user_info,
    type,
    callback,
    to_guide_id,
    to_guide_info_id
  ) => {
    console.log("batchedWriteGuide transaction");
    try {
      //console.log("batchedWriteGuide", guide_id, guide_info_id, user_info, type);
      var guide_data = JSON.parse(JSON.stringify(_guide_data));
      var guide_id = JSON.parse(JSON.stringify(_guide_id));
      var guide_info_id = JSON.parse(JSON.stringify(_guide_info_id));
      if (
        to_guide_id != null &&
        to_guide_info_id != null &&
        type == "overwrite"
      ) {
        guide_id = to_guide_id;
        guide_info_id = to_guide_info_id;
      }
      var guide_info = guide_data.attributes;
      console.log("guide_info access:", guide_info.access);
      console.log("guide_info type:", guide_info.type);
      if (type === "new") {
        guide_data.creator_id = user_info.uid;
        guide_info.creator_id = user_info.uid;
      }
      const _data = {
        data: JSON.stringify(guide_data),
      };
      if (type === "copy" || type === "new") _data.user_id = guide_info.user_id;

      // Prepare transaction
      var guide_data_ref = null;
      var guide_info_ref = null;
      await runTransaction(db, async (transaction) => {
        //var batch = batch(db);
        let guide_id_to_log = "";
        console.log("runTransaction1");
        if (type === "modify" || type === "overwrite") {
          //guide_data_ref = doc(db, "guide_data", guide_id);
          guide_data_ref = await transaction.update(
            doc(db, "guide_data", guide_id),
            _data
          );
          guide_id_to_log = guide_id;
        } else {
          //guide_data_ref = collection(db, "guide_data");
          console.log("runTransaction1A");
          guide_data_ref = await transaction.set(
            collection(db, "guide_data"),
            _data
          );
          console.log("runTransaction2", guide_data_ref.id);
          guide_id_to_log = guide_data_ref.id;
        }
        //console.log("batchedWriteGuide 2");
        guide_info.mod = DateTime.now().toISO({ zone: "utc" });
        if (type === "copy")
          guide_info.guide_name = guide_info.guide_name + "_C";
        if (type === "copy" || type === "new") {
          //guide_data.user_id = user_info.uid;
          guide_info.user_id = user_info.uid;
          guide_info.owner_name = `${user_info.first_name} ${user_info.last_name}`;
          guide_info.guide_id = guide_data_ref.id;
          guide_info.access = [user_info.uid];
          guide_info.created = guide_info.mod;
          guide_info.read = guide_info.mod;
          guide_info.copy = guide_info.mod;
          guide_info.rating = 0;
          guide_info.num_ratings = 0;
          guide_info.times_read = 0;
          guide_info.times_copied = 0;
          guide_info.type = "";
        }
        if (type !== "copy" && type !== "new") {
          delete guide_info.rating;
          delete guide_info.created;
          delete guide_info.read;
          delete guide_info.copy;
          delete guide_info.num_ratings;
          delete guide_info.times_read;
          delete guide_info.times_copied;
        }
        if (type === "overwrite") {
          delete guide_info.access;
          delete guide_info.guide_id;
          delete guide_info.owner_name;
          delete guide_info.user_id;
        }
        //guide_info.locked_until = DateTime.now().toISO({ zone: "utc" });

        delete guide_info.categories;
        delete guide_info.start_date;
        delete guide_info.end_date;
        delete guide_info.ratings;
        delete guide_info.price;
        delete guide_info.shared;
        delete guide_info.group_read;
        delete guide_info.group_copy;
        delete guide_info.group_modify;

        console.log("runTransaction3");
        //console.log("guide_info end:", guide_info);
        if (type === "modify" || type === "overwrite") {
          //guide_info_ref = doc(db, "guide_info", guide_info_id);
          guide_info_ref = await transaction.update(
            doc(db, "guide_info", guide_info_id),
            { ...guide_info }
          );
        } else {
          //guide_info_ref = collection(db, "guide_info");
          guide_info_ref = await transaction.set(db.collection("guide_info"), {
            ...guide_info,
          });
          console.log("runTransaction4");
        }
        //console.log("batchedWriteGuide 4");
        // Commit the batch

        ///////////////////////////Mobile//////////////////
        // let tracking_id = Platform.OS === "ios" ? "UA-252264346-3" : "UA-252264346-2";
        // const analytics = new Analytics(tracking_id);
        // analytics
        //   .event(new Event("Guide Access", `Guide ${type}`, guide_id_to_log, 0))
        //   .then(() => console.log("success"))
        //   .catch((e) => console.log(e.message));
        /////////////////////////////////////////////

        /////////////////Web///////////////////
        // ReactGA.event({
        //   category: "Guide Access",
        //   action: `Guide ${type}`,
        //   label: guide_id_to_log,
        // });
        ///////////////////////////////////////////////
      });
      console.log("batchedWriteGuide transaction success");
      callback({
        pass: true,
        new_doc_ref: guide_data_ref,
        new_info_ref: guide_info_ref,
      });
    } catch (error) {
      console.log("batchedWriteGuide transaction error:", error.message);
      callback({
        pass: false,
        new_doc_ref: null,
        new_info_ref: null,
        error: error,
      });
    }
  };

  // static batchedUpdateGuide = (guide_data, guide_id, guide_info_id, user_info, type, callback) => {
  //   console.log("batchedUpdateGuide");
  //   // Get a new write batch
  //   var guide_info = guide_data.attributes;
  //   //console.log("guide_info start:", guide_info);
  //   guide_data.user_id = user_info.uid;
  //   const _data = {
  //     data: JSON.stringify(guide_data),
  //     user_id: user_info.uid,
  //   };

  //   // Prepare batch
  //   var batch = batch(db);
  //   var add_guide_data_ref = doc(db, "guide_data");
  //   if (type === "modify") add_guide_data_ref = doc(db, "guide_data", guide_id);
  //   //console.log("add_guide_data_ref.id", add_guide_data_ref.id);
  //   // Add Write the guide_data to batch
  //   batch.set(add_guide_data_ref, _data);

  //   // write the guide_info
  //   guide_info.user_id = user_info.uid;
  //   guide_info.owner_name = `${user_info.first_name} ${user_info.last_name}`;
  //   guide_info.guide_id = add_guide_data_ref.id;
  //   guide_info.mod = DateTime.now().toISO({ zone: "utc" });
  //   if (type === "copy") guide_info.guide_name = guide_info.guide_name + "_C";
  //   if (type !== "modify") {
  //     guide_info.created = guide_info.mod;
  //     guide_info.read = guide_info.mod;
  //     guide_info.copy = guide_info.mod;
  //     guide_info.num_ratings = 0;
  //     guide_info.times_read = 0;
  //     guide_info.times_copied = 0;
  //   }
  //   // else {
  //   //   guide_info.access = [user_info.uid];
  //   // }
  //   //guide_info.locked_until = DateTime.now().toISO({ zone: "utc" });

  //   delete guide_info.categories;
  //   delete guide_info.start_date;
  //   delete guide_info.end_date;
  //   delete guide_info.ratings;
  //   delete guide_info.price;
  //   delete guide_info.shared;
  //   delete guide_info.group_read;
  //   delete guide_info.group_copy;
  //   delete guide_info.group_modify;
  //   delete guide_info.categories;
  //   //console.log("guide_info end:", guide_info);

  //   var add_guide_info_ref = doc(db, "guide_info");
  //   if (type == "modify") add_guide_info_ref = doc(db, "guide_info", guide_info_id);
  //   batch.set(add_guide_info_ref, { ...guide_info });

  //   // Commit the batch
  //   batch
  //     .commit()
  //     .then(() => {
  //       callback({ pass: true, new_doc_ref: add_guide_data_ref, new_info_ref: add_guide_info_ref });
  //     })
  //     .catch((error) => {
  //       callback({ pass: false, new_doc_ref: null, new_info_ref: null, error: error });
  //     });
  // };

  static copyGuideData = (guide_data, user_id, callback) => {
    console.log("copyGuideData");
    guide_data.user_id = user_id;
    this.addGuideData(guide_data, callback);
  };

  static readGuideInfo = async (guide_info_id, callback) => {
    console.log("readGuideInfo");
    try {
      const docRef = doc(db, "guide_info", guide_info_id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        console.log("readGuideInfo success");
        callback({ pass: true, res: docSnap.data(), doc_id: docSnap.id });
      } else {
        console.log("readGuideInfo failed");
        callback({ pass: false, res: "No info found", doc_id: null });
      }
    } catch (e) {
      console.log("readGuideInfo error: ", e.message);
      callback({ pass: false, res: e.message });
    }
  };

  static readGuideData = async (guide_id, callback) => {
    console.log("readGuideData");
    try {
      const docRef = doc(db, "guide_data", guide_id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        console.log("readGuideData success:");
        callback({ pass: true, res: docSnap.data(), guide_id: guide_id });
      } else {
        console.log("readGuideData failed");
        callback({ pass: false, res: "No info found", guide_id: guide_id });
      }
    } catch (e) {
      console.log("readGuideData error: ", e.message);
      callback({ pass: false, res: e.message });
    }
  };

  static getAllGuideInfo = async (user_id, callback, type) => {
    console.log("getAllGuideInfo");
    if (user_id == null) user_id = "XXXXXXXXXXX";

    // let compare_op2 = "!=";
    // let search_field2 = "type";
    // let access_array2 = "Featured";

    let compare_op = "array-contains-any";
    let search_field = "access";
    let access_array = [
      user_id,
      `${user_id}:R`,
      `${user_id}:C`,
      `${user_id}:M`,
      "All_R",
      "All_C",
      "All_M",
    ];
    if (type === "Featured") {
      compare_op = "==";
      access_array = "Featured";
      search_field = "type";
    }
    if (type === "Shared") {
      compare_op = "array-contains-any";
      search_field = "access";
      access_array = [
        `${user_id}:R`,
        `${user_id}:C`,
        `${user_id}:M`,
        "All_R",
        "All_C",
        "All_M",
      ];
    }
    if (type === "Mine") {
      compare_op = "array-contains-any";
      search_field = "access";
      access_array = [user_id];
    }

    //console.log("access_array", access_array);
    let guides = [];

    try {
      const q = query(
        collection(db, "guide_info"),
        where(search_field, compare_op, access_array)
      );
      const querySnapshot = await getDocs(q);
      querySnapshot.forEach(function (doc) {
        guides.push({ id: doc.id, data: doc.data() });
      });
      guides.forEach((guide_info) => {
        if (typeof guide_info.data.mod == "undefined")
          guide_info.data.mod = DateTime.now().toISO({ zone: "utc" });
        if (typeof guide_info.data.created == "undefined")
          guide_info.data.created = guide_info.mod;
        if (typeof guide_info.data.read == "undefined")
          guide_info.data.read = guide_info.mod;
        if (typeof guide_info.data.copy == "undefined")
          guide_info.data.copy = guide_info.mod;
        if (typeof guide_info.data.rating == "undefined")
          guide_info.data.rating = 0;
        if (isNaN(guide_info.data.rating)) guide_info.data.rating = 0;
        if (typeof guide_info.data.num_ratings == "undefined")
          guide_info.data.num_ratings = 0;
        if (isNaN(guide_info.data.num_ratings)) guide_info.data.num_ratings = 0;
        if (typeof guide_info.data.times_copied == "undefined")
          guide_info.data.times_copied = 0;
        if (isNaN(guide_info.data.times_copied))
          guide_info.data.times_copied = 0;
        if (typeof guide_info.data.times_read == "undefined")
          guide_info.data.times_read = 0;
        if (isNaN(guide_info.data.times_read)) guide_info.data.times_read = 0;
      });
      console.log("getAllGuideInfo success");
      callback({ pass: true, res: guides });
    } catch (e) {
      console.log("getAllGuideInfo error: ", e.message);
      callback({ pass: false, res: e.message });
    }
  };

  static deleteGuideData = (guide_id, callback) => {
    console.log("deleteGuideData");
    const docRef = doc(db, "guide_data", guide_id);
    deleteDoc(docRef)
      .then(function () {
        console.log("deleteGuideData success");
        callback({ pass: true, res: guide_id });
      })
      .catch(function (error) {
        console.error("deleteGuideData failed: ", error.message);
        callback({ pass: false, res: error });
      });
  };

  static deleteGuideInfo = (guide_info_id, callback) => {
    console.log("deleteGuideInfo");
    const docRef = doc(db, "guide_info", guide_info_id);
    deleteDoc(docRef)
      .then(function () {
        console.log("deleteGuideInfo success");
        callback({ pass: true, res: guide_info_id });
      })
      .catch(function (error) {
        console.error("deleteGuideInfo failed: ", error.message);
        callback({ pass: false, res: error });
      });
  };

  static getUserGuideDocIDs = async (uid, callback) => {
    console.log("getUserGuideDocIDs");
    try {
      let guide_data_ids = [];
      let guide_info_ids = [];
      const q = query(
        collection(db, "guide_info"),
        where("user_id", "==", uid)
      );
      const querySnapshot = await getDocs(q);
      querySnapshot.forEach((doc) => {
        guide_data_ids.push(doc.data().guide_id);
        guide_info_ids.push(doc.id);
      });
      console.log("getUserGuideDocIDs success:");
      callback({
        pass: true,
        guide_info_ids: guide_info_ids,
        guide_data_ids: guide_data_ids,
        error: "",
      });
    } catch (error) {
      console.log("getUserGuideDocIDs error:", error.message);
      callback({
        pass: false,
        guide_info_ids: guide_info_ids,
        guide_data_ids: guide_data_ids,
        error: error,
      });
    }
  };

  static removeGuidesFromIDs(guide_info_ids, guide_data_ids, callback) {
    if (guide_info_ids.length === 0 && guide_data_ids === 0) {
      callback({ pass: true, error: "" });
      return;
    }
    const db = firebase.firestore();
    let batch = db.batch();
    // let guide_info_Ref = db.collection("guide_info");
    // let guide_data_Ref = db.collection("guide_data");
    guide_info_ids.forEach((guide_info_id) => {
      batch.delete(db.collection("guide_info").doc(guide_info_id));
    });
    guide_data_ids.forEach((guide_data_id) => {
      batch.delete(db.collection("guide_data").doc(guide_data_id));
    });

    batch
      .commit()
      .then(() => {
        callback({ pass: true, error: "" });
      })
      .catch((error) => {
        console.log("removeGuidesFromIDs error", error.message);
        callback({ pass: false, error: error });
      });
  }

  static reviewExists = async (guide_info_id, user_id, callback) => {
    console.log("reviewExists");
    try {
      var reviewDocRef = doc(
        db,
        "guide_info",
        guide_info_id,
        "reviews",
        user_id
      );
      var reviewDoc = await transaction.get(reviewDocRef);
      if (reviewDoc.exists()) {
        console.log("reviewExists true");
        callback({ pass: true, review: reviewDoc.data() });
      } else {
        console.log("reviewExists false");
        callback({ pass: false, review: null });
      }
    } catch (error) {
      console.log("reviewExists false");
      callback({ pass: false, review: null });
    }
  };

  static addReviewTransaction = async (guide_info_id, review, callback) => {
    console.log("addReviewTransaction");
    try {
      await runTransaction(db, async (transaction) => {
        let infoDocRef = doc(db, "guide_info", guide_info_id);
        infoDoc = await transaction.get(infoDocRef);
        if (!infoDoc.exists()) {
          throw "Guide info does not exist!";
        }
        var num_ratings = infoDoc.data().num_ratings;
        if (isNaN(num_ratings)) num_ratings = 0;
        var rating = infoDoc.data().rating;
        if (isNaN(rating)) rating = 0;
        let reviewDocRef = doc(
          db,
          "guide_info",
          guide_info_id,
          "reviews",
          review.user_id
        );
        if (!reviewDoc.exists) {
          //new rating
          rating = review.rating;
          num_ratings = 1;
        } else {
          //update existing review
          rating =
            (rating * num_ratings - reviewDoc.data().rating + review.rating) /
            num_ratings;
        }
        transaction.update(infoDocRef, {
          rating: rating,
          num_ratings: num_ratings,
        });
        transaction.set(reviewDocRef, { ...review });
      });
      console.log("Add Review Transaction success: ");
      callback({ pass: true, error: "" });
    } catch (e) {
      console.log("Add Review Transaction failed: ", e.message);
      callback({ pass: false, error: error });
    }
  };

  static incrementCopiesTransaction = async (guide_info_id, callback) => {
    console.log("incrementCopiesTransaction");
    try {
      await runTransaction(db, async (transaction) => {
        let infoDocRef = doc(db, "guide_info", guide_info_id);
        infoDoc = await transaction.get(infoDocRef);
        if (!infoDoc.exists()) {
          throw "Guide info does not exist!";
        }
        var times_copied = infoDoc.data().times_copied;
        if (isNaN(times_copied)) times_copied = 0;
        times_copied += 1;
        transaction.update(infoDocRef, { times_copied: times_copied });
      });
      console.log("incrementCopiesTransaction success: ");
      callback({ pass: true, error: "" });
    } catch (e) {
      console.log("incrementCopiesTransaction failed: ", e.message);
      callback({ pass: false, error: error });
    }
  };

  //Not used
  static lockGuideTransaction = (guide_info_id, user_id, hours, callback) => {
    console.log("lockGuideTransaction");
    var infoDocRef = doc(db, "guide_info", guide_info_id);
    return db
      .runTransaction((transaction) => {
        return transaction.get(infoDocRef).then((infoDoc) => {
          var locked_until = infoDoc.data().locked_until;
          var locked_by = infoDoc.data().locked_by;
          if (typeof locked_until == "undefined")
            locked_until = DateTime.now().toISO({ zone: "utc" });
          if (typeof locked_by == "undefined") locked_by = "";
          if (locked_until < DateTime.now().toISO({ zone: "utc" })) {
            locked_by = user_id;
            locked_until = DateTime.now()
              .toISO({ zone: "utc" })
              .plus({ hours: hours });
          }
          transaction.update(infoDocRef, {
            locked_until: locked_until,
            locked_by: locked_by,
          });
        });
      })
      .then(() => {
        //console.log("Lock Guide Transaction successful!, locked_until:", locked_until, " by: ", locked_by);
        callback({ pass: true, error: "" });
      })
      .catch((error) => {
        //console.log("Lock Guide Transaction failed: ", error.message);
        callback({ pass: false, error: error });
      });
  };

  //Not used
  static unlockGuideTransaction = (guide_info_id, user_id, hours, callback) => {
    console.log("unlockGuideTransaction");
    var infoDocRef = doc(db, "guide_info", guide_info_id);
    return db
      .runTransaction((transaction) => {
        return transaction.get(infoDocRef).then((infoDoc) => {
          var locked_until = infoDoc.data().locked_until;
          var locked_by = infoDoc.data().locked_by;
          if (typeof locked_until == "undefined")
            locked_until = DateTime.now().toISO({ zone: "utc" });
          if (typeof locked_by == "undefined") locked_by = "";
          if (locked_by === user_id) {
            locked_until = DateTime.now().toISO({ zone: "utc" });
            locked_by = "";
          } else {
            callback({ pass: false, error: "This guide is not locked by you" });
            return;
          }
          transaction.update(infoDocRef, {
            locked_until: locked_until,
            locked_by: locked_by,
          });
        });
      })
      .then(() => {
        //console.log("Unlock Guide Transaction successful!, locked_until:", locked_until, " by: ", locked_by);
        callback({ pass: true, error: "" });
      })
      .catch((error) => {
        //console.log("Unlock Guide Transaction failed: ", error.message);
        callback({ pass: false, error: error });
      });
  };

  static doesGuideInfoExist = async (guide_info_id, callback) => {
    console.log("doesGuideInfoExist");
    try {
      const docRef = doc(db, "guide_info", guide_info_id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        console.log("guide info exists:");
        callback({ pass: true, error: "" });
      } else {
        console.log("guide info does not exist");
        callback({ pass: false, error: "" });
      }
    } catch (e) {
      console.log("Error reading guide info: ", e.message);
      callback({ pass: false, error: "" });
    }
  };

  static readGuideTransaction = async (guide_info_id, callback, uid) => {
    console.log("readGuideTransaction", guide_info_id, uid);
    var dataDoc = null;
    var infoDoc = null;
    var ownerDoc = null;
    var creatorDoc = null;
    var infoDocRef = null;
    var dataDocRef = null;
    var ownerDocRef = null;
    var creatorDocRef = null;

    try {
      await runTransaction(db, async (transaction) => {
        infoDocRef = doc(db, "guide_info", guide_info_id);
        infoDoc = await transaction.get(infoDocRef);
        if (!infoDoc.exists()) {
          throw "Guide info does not exist!";
        }
        dataDocRef = doc(db, "guide_data", infoDoc.data().guide_id);
        dataDoc = await transaction.get(dataDocRef);
        if (!dataDoc.exists()) {
          throw "Guide data does not exist!";
        }
        if (uid !== "guest") {
          var times_read = infoDoc.data().times_read;
          if (isNaN(times_read)) times_read = 0;
          times_read = times_read + 1;
          transaction.update(infoDocRef, { times_read: times_read });
        }
      });
      var ownerDoc = null;
      var creatorDoc = null;
      let q = query(
        collection(db, "users"),
        where("uid", "==", infoDoc.data().user_id)
      );
      let querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        console.log("Failed to find owner doc");
      } else {
        ownerDoc = querySnapshot.docs[0].data();
      }

      q = query(
        collection(db, "users"),
        where("uid", "==", infoDoc.data().creator_id)
      );
      querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        console.log("Failed to find creator doc");
      } else {
        creatorDoc = querySnapshot.docs[0].data();
        console.log("Found creator doc");
      }

      // ownerDocRef = doc(db, "users", infoDoc.data().user_id);
      // ownerDoc = await transaction.get(ownerDocRef);
      // if (!ownerDoc.exists()) ownerDoc = null;
      // creatorDocRef = doc(db, "users", infoDoc.data().creator_id);
      // creatorDoc = await transaction.get(creatorDocRef);
      // if (!creatorDoc.exists()) creatorDoc = ownerDoc;

      callback({
        pass: true,
        error: "",
        guide_id: dataDocRef.id,
        res: dataDoc.data(),
        infoDoc: infoDoc.data(),
        guide_info_id: guide_info_id,
        owner_info: ownerDoc,
        creator_info: creatorDoc,
      });
      // let tracking_id = Platform.OS === "ios" ? "UA-252264346-3" : "UA-252264346-2";
      // const analytics = new Analytics(tracking_id);
      // analytics
      //   .event(new Event("Guide Access", "Guide Read", dataDocRef.id, 0))
      //   .then(() => console.log("success"))
      //   .catch((e) => console.log(e.message));
      console.log("readGuideTransaction successful");
    } catch (e) {
      console.log("readGuideTransaction failed: ", e.message, e);
      callback({ pass: false, error: e, res: null, infoDoc: null });
    }
  };

  static getAllGuideReviews = async (guide_info_id, callback) => {
    console.log("getAllGuideReviews", guide_info_id);
    try {
      let reviews = [];
      const q = query(collection(db, "guide_info", guide_info_id, "reviews"));
      const querySnapshot = await getDocs(q);
      console.log("getAllGuideReviews success");
      querySnapshot.forEach((doc) => {
        reviews.push({ id: doc.id, data: doc.data() });
      });
      callback({ pass: true, reviews: reviews });
    } catch (error) {
      console.log("getAllGuideReviews failed:", error.message);
      callback({ pass: false, reviews: error });
    }
  };

  static DownloadOldGuide = (guide_id, callback, loadGuide, showGuide) => {
    console.log("DownloadOldGuide");
    var request = new XMLHttpRequest();
    request.onreadystatechange = function () {
      if (request.readyState == 4) {
        // The request is done; did it work?
        if (request.status === 200) {
          if (request.responseText != null) {
            callback(request.responseText, loadGuide, showGuide);
          } else {
            console.log("Error in DownloadGuide");
            callback(null);
          }
        }
      }
      // else {
      //   console.warn("error downloading guide!", request.status);
      //   callback(null);
      // }
    };
    request.open(
      "GET",
      `http://www.liquidguides.com/database/download_GuideSections.php?guide_id=${guide_id}`
    );
    request.send();
  };
}
