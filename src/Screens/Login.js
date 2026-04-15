import { Component } from "react";
import {
  TextInput,
  Platform,
  StyleSheet,
  View,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Text } from "native-base";
import DataBase from "../dataBase/liquidGuides";
import { connect } from "react-redux";
import { setUserInfo, setFBCredentials } from "../Store/Actions/Actions";
import { AUTHORIZATION_LEVEL, COLORS } from "../Common/Common";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import SwitchSelector from "react-native-switch-selector";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import A_Button from "../components/A_Button";
import TextLink from "../components/TextLink";
import User from "../Models/User";
// import { ScrollView } from "react-native-gesture-handler";

class LoginScreen extends Component {
  constructor(props) {
    super(props);
    const mode = this.props.route.params?.mode || "Login";
    const email =
      this.props.Authorization == AUTHORIZATION_LEVEL.GUEST
        ? ""
        : this.props.user_info.email;
    const callback = this.props.route.params?.callback;
    const callback2 = this.props.route.params?.callback2;
    //const loginMode = this.props.Authorization == AUTHORIZATION_LEVEL.GUEST ? "Register" : "Login";
    this.state = {
      email: email,
      password: "",
      firstName: "",
      lastName: "",
      loginMode: mode,
      mode: mode,
      callback: callback,
      callback2: callback2,
      activityIndicator: false,
      registerWithEmailLink: false,
      showPassword: false,
    };
    this.handleChangeEmail = this.handleChangeEmail.bind(this);
    this.handleChangePassword = this.handleChangePassword.bind(this);
    this.handleChangeFirstName = this.handleChangeFirstName.bind(this);
    this.handleChangeLastName = this.handleChangeLastName.bind(this);
  }
  componentDidMount() {
    const { navigation, route } = this.props;
    const _title = route?.params?.mode ?? "Login";

    navigation.setOptions({
      title: _title,
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
    });
  }
  handleChangeEmail = (newText) => {
    this.setState({ ...this.state, email: newText });
  };

  handleChangePassword = (newText) => {
    this.setState({ ...this.state, password: newText });
  };

  handleChangeFirstName = (newText) => {
    if (newText != "") {
      var re = /^[a-zA-Z0-9 +(),-_]+$/;
      //console.log(re.test(newText));
      if (!re.test(newText)) return;
    }
    this.setState({ ...this.state, firstName: newText });
  };

  handleChangeLastName = (newText) => {
    if (newText != "") {
      var re = /^[a-zA-Z0-9 +(),-_]+$/;
      //console.log(re.test(newText));
      if (!re.test(newText)) return;
    }
    this.setState({ ...this.state, lastName: newText });
  };

  // facebookLogin = () => {
  //   var provider = new firebase.auth.FacebookAuthProvider();
  //   firebase.auth().useDeviceLanguage();
  // }

  _FBCredentials = null;
  _FBRegistration = false;
  _FBAction = "login";

  loginWithFB = () => {
    this._FBAction = "login";
    this.getFBCredentialsFB();
  };

  registerThroughFB = () => {
    this._FBAction = "register";
    this.getFBCredentialsFB();
  };

  // getFBCredentialsFB = async () => {
  //   if (this._FBCredentials == null) {
  //     try {
  //       await Facebook.initializeAsync({
  //         appId: "343878283831894",
  //       });
  //       const { type, token, expirationDate, permissions, declinedPermissions } =
  //         await Facebook.logInWithReadPermissionsAsync({
  //           permissions: ["public_profile", "email"],
  //         });
  //       if (type === "success") {
  //         // Get the user's name using Facebook's Graph API
  //         const response = await fetch(
  //           `https://graph.facebook.com/me?fields=email,first_name,last_name&access_token=${token}`
  //         );

  //         //"https://graph.facebook.com/me?fields=birthday,email,hometown&access_token={token}"

  //         //Alert.alert("Logged in!", `Hi ${(await response.json()).name}!`);
  //         this._FBCredentials = await response.json();
  //         this.props.onSetFBCredentials(this._FBCredentials);
  //         //return this._FBCredentials;
  //       } else {
  //         //return null;
  //       }
  //     } catch ({ message }) {
  //       //alert(`Facebook Login Error: ${message}`);
  //       //return null;
  //     }
  //   }
  //   //this._FBCredentials = this.FBAuthenticate();
  //   if (this._FBCredentials == null) {
  //     Alert.alert("Error with Facebook login");
  //     //return;
  //   }

  //   //console.log("getFBCredentialsFB", this._FBCredentials);
  //   this.setState({ activityIndicator: true });
  //   User.findUserByFBID(this._FBCredentials.id, this.findUserByFBIDCallback);
  // };

  // FBAuthenticate = async () => {
  //   try {
  //     await Facebook.initializeAsync({
  //       appId: "343878283831894",
  //     });
  //     const { type, token, expirationDate, permissions, declinedPermissions } =
  //       await Facebook.logInWithReadPermissionsAsync({
  //         permissions: ["public_profile", "email"],
  //       });
  //     if (type === "success") {
  //       // Get the user's name using Facebook's Graph API
  //       const response = await fetch(
  //         `https://graph.facebook.com/me?fields=email,first_name,last_name&access_token=${token}`
  //       );

  //       //"https://graph.facebook.com/me?fields=birthday,email,hometown&access_token={token}"

  //       //Alert.alert("Logged in!", `Hi ${(await response.json()).name}!`);
  //       this._FBCredentials = await response.json();
  //       return this._FBCredentials;
  //     } else {
  //       console.log("Error in FBAuthenticate");
  //       return null;
  //     }
  //   } catch ({ message }) {
  //     //alert(`Facebook Login Error: ${message}`);
  //     console.log("Error 2 in FBAuthenticate");
  //     return null;
  //   }
  // };

  findUserByFBIDCallback = (res) => {
    //console.log("findUserByFBIDCallback", res);
    if (res.pass == false) {
      //User.findUserByEmail(this._FBCredentials.email, this.findUserByEmailCallback);

      this.setState({ activityIndicator: false });
      console.log("User ID not found. Add new entry");
      let user_info = new User();
      let _user_info = user_info.data;
      _user_info.uid = "fb_" + this._FBCredentials.id;
      _user_info.last_name = this._FBCredentials.last_name;
      _user_info.fb_id = this._FBCredentials.id;
      _user_info.email = this._FBCredentials.email;
      _user_info.first_name = this._FBCredentials.first_name;
      _user_info.last_name = this._FBCredentials.last_name;

      this.props.onSetUserInfo(_user_info);
      this._FBRegistration = true;
      this.addUser(_user_info);

      return;
    } else {
      //console.log("user record already exist, so update it", res.doc_id);
      let _user_info = res.res;
      (_user_info.fb_id = this._FBCredentials.id),
        (_user_info.email = this._FBCredentials.email),
        (_user_info.uid = res.doc_id);
      this._fb_user_uid = res.doc_id;
      //console.log("findUserByFBIDCallback", _user_info.uid);
      this.props.onSetUserInfo(_user_info);
      this._FBRegistration = true;
      this.updateUser(_user_info);
    }
    // //console.log("findUserByFBIDCallback end");
  };

  findUserByEmailCallback = (res) => {
    // //console.log("findUserByEmailCallback", res.pass);
    if (res.pass == false) {
      this.setState({ activityIndicator: false });
      //console.log("Add new entry");
      let user_info = new User();
      let _user_info = user_info.data;
      _user_info.uid = "fb_" + this._FBCredentials.id;
      _user_info.fb_id = this._FBCredentials.id;
      _user_info.email = this._FBCredentials.email;
      _user_info.first_name = this._FBCredentials.first_name;
      _user_info.last_name = this._FBCredentials.last_name;
      //console.log("findUserByEmailCallback", _user_info.uid);
      this.props.onSetUserInfo(_user_info);
      this._FBRegistration = true;
      this.addUser(_user_info);
    } else {
      //console.log("Update existing user entry", res.doc_id);
      let _user_info = res.res;
      (_user_info.fb_id = this._FBCredentials.id),
        (_user_info.email = this._FBCredentials.email),
        //console.log("findUserByEmailCallback 2", _user_info.uid);
        this.props.onSetUserInfo(_user_info);
      this._FBRegistration = true;
      this.updateUser(_user_info);
    }
  };

  // FBlogOut = async () => {
  //   const auth = await Facebook.getAuthenticationCredentialAsync();
  //   if (auth) await Facebook.logOutAsync();
  //   //console.log(await logout.json());
  // };

  // FBcheckLoggedIn = async () => {
  //   const auth = await Facebook.getAuthenticationCredentialAsync();

  //   if (!auth) {
  //     //console.log("Not logged in");
  //   } else {
  //     //console.log("Logged in");
  //   }
  // };

  _uid = null;
  SignUp = () => {
    //console.log("SignUp", this.state.email);
    if (!this.valid_email(this.state.email)) {
      alert("Please enter valid email.");
      return false;
    }
    if (!this.state.registerWithEmailLink) {
      if (this.state.password == "") {
        alert("Please enter Password.");
        return false;
      }
      // if (this.state.firstName == "") {
      //   alert("Please enter First Name.");
      //   return false;
      // }
      // if (this.state.lastName == "") {
      //   alert("Please enter Last Name.");
      //   return false;
      // }
      DataBase.SignUp(
        this.state.email,
        this.state.password,
        this.SignUpCallback
      );
      this.setState({ activityIndicator: true });
    } else
      DataBase.SignUpWithLink(this.state.email, this.SignUpWithLinkCallback);
    //DataBase.SignUp("tom@giammarresi.com", "tom123", this.SignUpCallback);
  };

  SignUpWithLinkCallback = (res) => {
    //console.log("SignUpWithLinkCallback", res);
    if (res.pass == true) {
      Alert.alert(
        "Registration",
        "A registration email has been sent. Complete it and return here to login."
      );
      this.setState({ loginMode: "Login" });
    } else {
      this.setState({ activityIndicator: false });
      Alert.alert(
        "An error ocurred",
        "Check network connectivity and try again."
      );
    }
  };

  SignUpCallback = (res) => {
    //console.log("SignUpCallback", res.pas);
    if (res.pass == false) {
      this.setState({ activityIndicator: false });
      Alert.alert(
        "Sign Up Error",
        res.res.toString(),
        [
          {
            text: "OK",
            style: "cancel",
          },
        ],
        { cancelable: false }
      );
      return;
    } else {
      let user_info = new User();
      let _user_info = user_info.data;
      _user_info.uid = res.res.user.uid;
      _user_info.email = res.res.user.email;
      _user_info.first_name = this.state.firstName;
      _user_info.last_name = this.state.lastName;
      //console.log("SignUpCallback", _user_info.uid);
      this.props.onSetUserInfo(_user_info);
      this.addUser(_user_info);
    }
  };

  _fb_user_uid = null;
  updateUser = (_user_info) => {
    //console.log("updateUser", this.props.user_info);
    if (this.props.user_info.uid == null) {
      this.setState({ activityIndicator: false });
      console.log("Update user error");
      return;
    }
    DataBase.updateUser(_user_info, _user_info.uid, this.updateUserCallback);
  };

  addUser = (_user_info) => {
    //console.log("addUser", _user_info);
    if (_user_info.uid == null) {
      this.setState({ activityIndicator: false });
      console.log("Add user error");
      return;
    }
    User.addUser(_user_info, this.addUserCallback);
  };

  _uid = null;

  updateUserCallback = (res) => {
    //console.log("updateUserCallback: ", res);
    if (res.pass == true) {
      //console.log("user added, uid: ", res.res);

      //this.state.callback2(res.doc_id);

      this._uid = res.res;
      setTimeout(this.timeoutFunc, 1000);
      return;
    }
    //console.log("res.res", res.res);
    this.setState({ activityIndicator: false });
    Alert.alert("Error adding user");
  };

  addUserCallback = (res) => {
    //console.log("addUserCallback: ", res);
    if (res.pass == true) {
      //console.log("user added, uid: ", res.res);

      this._fb_user_uid = res.res;

      this._uid = res.res;
      setTimeout(this.timeoutFunc, 1000);
      return;
    }
    //console.log("res.res", res.res);
    this.setState({ activityIndicator: false });
    Alert.alert("Error adding user");
  };

  timeoutFunc = () => {
    //console.log("timeoutFunc");
    this.state.callback2(this._fb_user_uid);
    if (this._FBRegistration) {
      DataBase.AnonymousLogin(this.anonymousLoginCallback);
    } else
      DataBase.Login(this.state.email, this.state.password, this.loginCallback);
  };

  Login = () => {
    //console.log("Login", this.state.email, this.state.password);
    if (!this.valid_email(this.state.email)) {
      alert("Please enter valid email.");
      return false;
    }
    if (this.state.password == "") {
      alert("Please enter Password.");
      return false;
    }
    this.setState({ activityIndicator: true });
    DataBase.Login(this.state.email, this.state.password, this.loginCallback);
  };

  anonymousLoginCallback = (res) => {
    //console.log("anonymousLoginCallback", res.pass);
    this.setState({ activityIndicator: false });
    if (res.pass == true) {
      //console.log("anonymousLoginCallback", res.res.user.uid);

      //this.props.onSetUserInfo({ uid: res.res.user.uid, email: res.res.user.email });
      //console.log("anonymousLoginCallback", { uid: this._uid, email: res.res.user.email });
      if (this._uid != null)
        DataBase.readUser(this._uid, this.readUserCallback);
    } else {
      this.setState({ activityIndicator: false });
      Alert.alert(
        "Login Error",
        res.res.toString(),
        [
          {
            text: "OK",
            style: "cancel",
          },
        ],
        { cancelable: false }
      );
    }
  };

  loginCallback = (res) => {
    //console.log("loginCallback", res);
    if (res.pass == true) {
      //console.log("loginCallback", this._uid, res.res.user.uid);
      //console.log("loginCallback", { uid: res.res.user.uid, email: res.res.user.email });
      let user_info = new User();
      let _user_info = user_info.data;
      _user_info.uid = res.res.user.uid;
      _user_info.email = res.res.user.email;
      this.props.onSetUserInfo(_user_info);
      //User.readUser(res.res.user.uid, this.readUserCallback);
      DataBase.findUserByUID(res.res.user.uid, this.readUserCallback);
    } else {
      this.setState({ activityIndicator: false });
      Alert.alert(
        "Login Error",
        res.res.toString(),
        [
          {
            text: "OK",
            style: "cancel",
          },
        ],
        { cancelable: false }
      );
    }
  };

  readUserCallback = (res) => {
    //console.log("readUserCallback", res);
    this.setState({ activityIndicator: false });
    if (res.pass == true) {
      let user_info = res.res;
      this.props.onSetUserInfo(user_info);
      if (this.state.callback != null) this.state.callback();
      this.props.navigation.goBack();
      //console.log("readUserCallback, goback");
    } else
      Alert.alert(
        "Read User Error",
        res.res.toString(),
        [
          {
            text: "OK",
            style: "cancel",
          },
        ],
        { cancelable: false }
      );
  };

  Logout = () => {
    this.FBlogOut();
    DataBase.Logout(this.logoutCallback);
  };

  logoutCallback = (res) => {
    if (res.pass == true) {
      this.props.onSetUserInfo({ uid: null, email: null });
    }
  };

  forgotPassword = () => {
    const valid = this.valid_email(this.state.email);
    if (valid)
      DataBase.forgotPassword(this.state.email, this.forgotPasswordCallback);
  };

  forgotPasswordCallback = (res) => {
    if (res == true) Alert.alert("Please check your email...");
    else {
      let msg =
        typeof res.message != "undefined"
          ? res.message.toString()
          : "Unknown error";
      Alert.alert("Error resetting password: ", msg);
    }
  };

  valid_email = (email) => {
    const reg = /^[A-Z0-9._%+-]+@([A-Z0-9-]+\.)+[A-Z]{2,4}$/i;
    if (reg.test(email)) {
      return true;
    }
    alert("Please enter valid email.");
    return false;
  };

  modeSelected = (value) => {
    let email = "";
    if (
      value == "Forgot Password" &&
      this.props.Authorization != AUTHORIZATION_LEVEL.GUEST
    )
      email = this.props.user_info.email;
    this.setState({ loginMode: value });
  };

  switchToRegister = () => {
    this.setState({ loginMode: "Register" });
  };

  switchToForgotPassword = () => {
    this.setState({ loginMode: "Forgot Password" });
  };

  showHidePassword = () => {
    this.setState({ showPassword: !this.state.showPassword });
  };

  render() {
    let options = [
      { label: "Login", value: "Login" },
      { label: "Register", value: "Register" },
      { label: "Forgot Password", value: "Forgot Password" },
    ];
    // if (this.props.Authorization == AUTHORIZATION_LEVEL.GUEST)
    //   options = [
    //     { label: "Login", value: "Login" },
    //     { label: "Register", value: "Register" },
    //   ];
    return (
      <KeyboardAvoidingView
        keyboardVerticalOffset={80}
        behavior={Platform.OS === "ios" ? "padding" : null}
        style={styles.container}
      >
        <ScrollView>
          <View style={styles.container}>
            {this.state.activityIndicator == true ? (
              <View style={styles.activity}>
                <ActivityIndicator size="large" color="#0000ff" />
              </View>
            ) : null}
            {/* <View justifyContent="center" alignItems="center">
              <Image style={styles.image} source={require("../assets/icon.png")}></Image>
            </View> */}
            {/* <View marginTop={10} marginBottom={10}>
              <Text style={GlobalStyles.text_heading_blue}>{this.state.loginMode}</Text>
            </View> */}
            <View flexDirection="column" marginLeft={10} marginTop={20}>
              <Text>Email: (required)</Text>
              <View style={GlobalStyles.roundedViewOutline} flexDirection="row">
                <View
                  alignItems="center"
                  justifyContent="center"
                  marginLeft={10}
                >
                  <Ionicons
                    name="mail"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                </View>
                <TextInput
                  value={this.state.email}
                  onChangeText={this.handleChangeEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="Email"
                  placeholdeTextColor="rgba(255,255,255,0.7)"
                  style={{
                    height: 40,
                    width: 220,
                    marginLeft: 5,
                    fontSize: 16,
                  }}
                ></TextInput>
              </View>
            </View>
            {this.state.loginMode == "Login" ||
            (this.state.loginMode == "Register" &&
              this.state.registerWithEmailLink == false) ? (
              <View
                flex={1}
                flexDirection="row"
                alignItems="center"
                justifyContent="center"
              >
                <View flexDirection="column" marginLeft={10} marginTop={5}>
                  <Text>Password: (required)</Text>
                  <View
                    flex={12}
                    style={GlobalStyles.roundedViewOutline}
                    flexDirection="row"
                  >
                    <View
                      alignItems="center"
                      justifyContent="center"
                      marginLeft={10}
                    >
                      <FontAwesome
                        name="lock"
                        size={30}
                        style={GlobalStyles.iconStyle}
                      />
                    </View>
                    <TextInput
                      value={this.state.password}
                      onChangeText={this.handleChangePassword}
                      keyboardType="default"
                      placeholder="Password"
                      autoCapitalize="none"
                      secureTextEntry={!this.state.showPassword}
                      placeholdeTextColor="rgba(255,255,255,0.7)"
                      style={{
                        height: 40,
                        width: 220,
                        marginLeft: 5,
                        fontSize: 16,
                      }}
                    ></TextInput>
                  </View>
                </View>
                <View flex={1} marginRight={5} marginTop={10}>
                  <TouchableOpacity onPress={() => this.showHidePassword()}>
                    <Ionicons name="eye-outline" size={30} color="black" />
                    {/* <FontAwesome name="long-arrow-left" size={30} color="#3498db" /> */}
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}
            {/* <View marginTop={5}>
                <TextLink method={this.showHidePassword} text="show/hide Password"></TextLink>
              </View> */}
            {this.state.loginMode == "Register" &&
            !this.state.registerWithEmailLink ? (
              <View flexDirection="column" marginLeft={10} marginTop={5}>
                <Text>First Name: (optional)</Text>
                <View
                  style={GlobalStyles.roundedViewOutline}
                  flexDirection="row"
                >
                  <View
                    alignItems="center"
                    justifyContent="center"
                    marginLeft={10}
                  >
                    <FontAwesome
                      name="user"
                      size={30}
                      style={GlobalStyles.iconStyle}
                    />
                  </View>
                  <TextInput
                    value={this.state.firstName}
                    onChangeText={this.handleChangeFirstName}
                    keyboardType="default"
                    placeholder="First Name"
                    //autoCapitalize="none"
                    placeholdeTextColor="rgba(255,255,255,0.7)"
                    style={{
                      height: 30,
                      width: 220,
                      marginLeft: 5,
                      fontSize: 16,
                    }}
                  ></TextInput>
                </View>
              </View>
            ) : null}

            {this.state.loginMode == "Register" &&
            !this.state.registerWithEmailLink ? (
              <View flexDirection="column" marginLeft={10} marginTop={5}>
                <Text>Last Name: (optional)</Text>
                <View
                  style={GlobalStyles.roundedViewOutline}
                  flexDirection="row"
                >
                  <View
                    alignItems="center"
                    justifyContent="center"
                    marginLeft={10}
                  >
                    <FontAwesome
                      name="user"
                      size={30}
                      style={GlobalStyles.iconStyle}
                    />
                  </View>
                  <View flexDirection="column" marginLeft={10}></View>
                  <TextInput
                    value={this.state.lastName}
                    onChangeText={this.handleChangeLastName}
                    keyboardType="default"
                    placeholder="Last Name"
                    //autoCapitalize="none"
                    placeholdeTextColor="rgba(255,255,255,0.7)"
                    style={{
                      height: 30,
                      width: 220,
                      marginLeft: 5,
                      fontSize: 16,
                    }}
                  ></TextInput>
                </View>
                <Text>
                  Note: The email is only used when you request a reset password
                  email. All information is encrypted when transmitted, stored
                  on our severs and not shared. You can delete the account and
                  all associated information at any time.
                </Text>
              </View>
            ) : null}

            {true == false ? (
              <View marginTop={20} marginBottom={40}>
                <SwitchSelector
                  initial={
                    this.state.loginMode == "Login"
                      ? 0
                      : this.state.loginMode == "Register"
                      ? 1
                      : 2
                  }
                  onPress={(value) => this.modeSelected(value)}
                  value={
                    this.state.loginMode == "Login"
                      ? 0
                      : this.state.loginMode == "Register"
                      ? 1
                      : 2
                  }
                  height={30}
                  buttonColor={"#27ae60"}
                  bold={true}
                  options={options}
                />
              </View>
            ) : null}
            {this.state.loginMode == "Login" ? (
              <View marginTop={30}>
                <A_Button method={this.Login} text="Login"></A_Button>
                {/* Removed for now
                <View flexDirection="row" justifyContent="center">
                  <Text textAlign="center">Or</Text>
                </View>
                {/* <View marginTop={10}>
                  <A_Button
                    method={this.loginWithFB}
                    text="Login with Facebook"
                    marginTop={50}
                    icon_before={<FontAwesome name="facebook" size={30} color={COLORS.WHITE} />}
                    color="#4064AD"
                  ></A_Button>
                </View> */}
                <View marginTop={20}>
                  <TextLink
                    method={this.switchToForgotPassword}
                    text="Forgot Password?"
                  ></TextLink>
                </View>
                <View marginTop={20}>
                  <TextLink
                    method={this.switchToRegister}
                    text="Don't have an account? Register here."
                  ></TextLink>
                </View>
              </View>
            ) : null}
            {this.state.loginMode == "Logout" ? (
              <View marginTop={50}>
                <A_Button
                  method={this.Logout}
                  text="Logout"
                  marginTop={50}
                ></A_Button>
              </View>
            ) : null}
            {this.state.loginMode == "Register" ? (
              <View>
                <View marginTop={20}>
                  <A_Button
                    method={this.SignUp}
                    text="Register"
                    marginTop={50}
                  ></A_Button>
                </View>
                {/* Removed for now
                <View flexDirection="row" justifyContent="center">
                  <Text textAlign="center">Or</Text>
                </View>
                <View marginTop={10}>
                  <A_Button
                    method={this.loginWithFB}
                    text="Register with Facebook"
                    marginTop={50}
                    icon_before={<FontAwesome name="facebook" size={30} color={COLORS.WHITE} />}
                    color="#4064AD"
                  ></A_Button>
                </View> */}
              </View>
            ) : null}

            {this.state.loginMode == "Forgot Password" ? (
              <View marginTop={50}>
                <A_Button
                  method={this.forgotPassword}
                  text="Forgot Password"
                ></A_Button>
              </View>
            ) : null}
            {/* <View marginTop={50}>
            <A_Button method={this.registerThroughFB} text="Register using Facebook" marginTop={50}></A_Button>
          </View>
          <View marginTop={50}>
            <A_Button method={this.loginWithFB} text="Login using Facebook" marginTop={50}></A_Button>
          </View>
          <View marginTop={50}>
            <A_Button method={this.FBlogOut} text="Facebook Logout" marginTop={50}></A_Button>
          </View>
          <View marginTop={50}>
            <A_Button method={this.FBcheckLoggedIn} text="Check Facebook Login status" marginTop={50}></A_Button>
          </View> */}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    justifyContent: "flex-start",
  },

  logoContainer: {
    alignItems: "center",
    flexGrow: 1,
    justifyContent: "center",
  },
  logo: {
    width: 100,
    height: 100,
  },
  title: {
    color: "#FFF",
    //marginTop: 10,
    width: 190,
    textAlign: "center",
    opacity: 0.9,
  },
  input: {
    //height: 40,
    backgroundColor: "rgba(255,255,255,0.2)",
    //marginBottom: 20,
  },
  formContainer: {
    padding: 20,
  },
  buttonContainer: {
    backgroundColor: "#2980b9",
    padding: 15,
    height: 50,
    marginBottom: 20,
  },
  buttonText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
  },
  buttonAlignment: {
    flex: 1,
    flexDirection: "column",
  },
  image: {
    width: 100,
    height: 100,
    resizeMode: "contain",
    //borderRadius: 10,
    //overflow: "hidden",
  },
});
function mapStateToProps(state) {
  return {
    user_info: state.theGuideReducer.user_info,
    Authorization: state.theGuideReducer.Authorization,
    FBCredentials: state.theGuideReducer.FBCredentials,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onSetUserInfo: (user_info) => dispatch(setUserInfo(user_info)),
    onSetFBCredentials: (fb_credentials) =>
      dispatch(setFBCredentials(fb_credentials)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(LoginScreen);
