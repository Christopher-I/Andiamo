import { Component } from "react";
import {
  Image,
  StyleSheet,
  FlatList,
  View,
  Alert,
  Pressable,
} from "react-native";
import { connect } from "react-redux";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import Prompt from "react-native-prompt-crossplatform";
import {
  getGroupsToDisplay,
  getPlacesToDisplay,
  getMapToDisplay,
} from "../Store/Actions/Actions";
import Place from "../Models/Place";
import {
  Screen,
  Text,
  Skeleton,
  EmptyState,
} from "../components/primitives";
import {
  SEMANTIC_COLORS,
  SPACING,
  RADIUS,
  BORDER_WIDTH,
  SIZE,
} from "../theme";

class Groups extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visiblePrompt: false,
      group_name: "",
      add: true,
      defaultGroup: "",
    };
  }

  componentDidMount() {
    const { navigation } = this.props;
    navigation.setOptions({
      title: "Groups",
      headerTintColor: SEMANTIC_COLORS.accent,
      headerBackTitle: "",
      headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <Pressable
          onPress={() => this.showPrompt(true, null, this)}
          accessibilityRole="button"
          accessibilityLabel="Add group"
          hitSlop={12}
          style={styles.headerAction}
        >
          <Ionicons
            name="add-circle-outline"
            size={28}
            color={SEMANTIC_COLORS.accent}
          />
        </Pressable>
      ),
    });
  }

  deleteGroup = (group) => {
    Alert.alert(
      "Delete group?",
      "This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => this._deleteGroup(group) },
      ],
      { cancelable: true }
    );
  };

  _group = null;
  _group_obj = null;

  showPrompt = (add, group, _this) => {
    _this._group_obj = group;
    if (group != null) _this._group = group.name;
    if (add) {
      _this.setState({ visiblePrompt: true, add: add, defaultGroup: "" });
    } else {
      _this.setState({
        visiblePrompt: true,
        add: add,
        defaultGroup: group.name,
      });
    }
  };

  _deleteGroup = (group) => {
    this.props.Guide.deleteGroup(group);
    this.props.onGetGroupsToDisplay(this.props.guide_id);

    const refresh_method = this.props.route?.params?.refresh_method;
    if (refresh_method != null) {
      const gtd = this.props.Guide.getGroupsToDisplay();
      refresh_method(gtd);
    }
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
  };

  addEditGroup = () => {
    if (this.state.add == true) {
      this.props.Guide.addGroup(this.state.group_name);
    } else {
      this._group_obj.value.name = this.state.group_name;
      this.props.Guide.modifyGroup(this._group_obj.value, this._group_obj.value);
    }
    this.props.onGetGroupsToDisplay(this.props.guide_id);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.setState({ visiblePrompt: false });

    const refresh_method = this.props.route?.params?.refresh_method;
    if (refresh_method != null) {
      const gtd = this.props.Guide.getGroupsToDisplay();
      refresh_method(gtd);
    }
  };

  chooseGroupIcon = (group) => {
    this._group_obj = group;
    this.props.navigation.navigate("IconsDialog", {
      callback: this.chooseGroupIconCallback,
    });
  };

  chooseGroupIconCallback = (icon) => {
    this._group_obj.value.poi_img = icon.id;
    this._group_obj.value.url = icon.value;
    this.props.Guide.modifyGroup(this._group_obj.value, this._group_obj.value);
    this.props.onGetGroupsToDisplay(this.props.guide_id);
  };

  catTextChanged = (text) => {
    this.setState({ group_name: text });
  };

  renderSeparator = () => <View style={styles.separator} />;

  renderItem = ({ item }) => {
    const poiImage = Place.getItemPOIImage(item.value);
    const imageIsString = typeof poiImage === "string";

    return (
      <View style={styles.row}>
        <Pressable
          onPress={() => this.chooseGroupIcon(item)}
          accessibilityRole="button"
          accessibilityLabel={`Change icon for ${item.name}`}
          style={styles.iconWell}
          hitSlop={8}
        >
          {imageIsString ? (
            <Image style={styles.icon} source={{ uri: poiImage }} />
          ) : (
            <Image style={styles.icon} source={poiImage} />
          )}
        </Pressable>

        <Pressable
          onPress={() => this.chooseGroupIcon(item)}
          accessibilityRole="button"
          accessibilityLabel={`Edit icon for ${item.name}`}
          style={styles.nameWell}
        >
          <Text variant="body" numberOfLines={1}>{item.name}</Text>
        </Pressable>

        <View style={styles.actions}>
          <Pressable
            onPress={() => this.showPrompt(false, item, this)}
            accessibilityRole="button"
            accessibilityLabel={`Rename ${item.name}`}
            hitSlop={12}
            style={styles.actionButton}
          >
            <FontAwesome name="edit" size={22} color={SEMANTIC_COLORS.accent} />
          </Pressable>
          <Pressable
            onPress={() => this.deleteGroup(item)}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${item.name}`}
            hitSlop={12}
            style={styles.actionButton}
          >
            <Ionicons name="trash-outline" size={22} color={SEMANTIC_COLORS.danger} />
          </Pressable>
        </View>
      </View>
    );
  };

  renderLoading = () => (
    <View style={styles.loadingBlock}>
      {[0, 1, 2, 3, 4].map((i) => (
        <View key={i} style={styles.skeletonRow}>
          <Skeleton width={SIZE.icon.md} height={SIZE.icon.md} radius={RADIUS.sm} />
          <View style={styles.skeletonTextBlock}>
            <Skeleton width="60%" height={14} />
          </View>
        </View>
      ))}
    </View>
  );

  renderEmpty = () => (
    <EmptyState
      title="No groups yet"
      description="Groups help you cluster related places. Tap the plus button above to create your first one."
      actionLabel="Add group"
      onAction={() => this.showPrompt(true, null, this)}
    />
  );

  render() {
    const { GroupsToDisplay, activityIndicator } = this.props;
    const isLoading = activityIndicator === true;
    const isEmpty = !isLoading && (!GroupsToDisplay || GroupsToDisplay.length === 0);

    return (
      <Screen padded={false} keyboardAvoiding={false}>
        <Prompt
          title={this.state.add == true ? "Add group" : "Rename group"}
          defaultValue={this.state.defaultGroup}
          inputPlaceholder=""
          placeholder="Group name"
          submitButtonText="Save"
          cancelButtonText="Cancel"
          primaryColor={SEMANTIC_COLORS.accent}
          isVisible={this.state.visiblePrompt}
          onChangeText={(text) => this.catTextChanged(text)}
          onCancel={() => this.setState({ visiblePrompt: false })}
          onSubmit={() => this.addEditGroup()}
        />

        {isLoading ? (
          this.renderLoading()
        ) : isEmpty ? (
          this.renderEmpty()
        ) : (
          <FlatList
            data={GroupsToDisplay}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="always"
            extraData={this.props.editMode}
            renderItem={this.renderItem}
            ItemSeparatorComponent={this.renderSeparator}
            contentContainerStyle={styles.listContent}
          />
        )}
      </Screen>
    );
  }
}

const styles = StyleSheet.create({
  headerAction: {
    marginRight: SPACING.xl,
  },
  listContent: {
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xxl,
  },
  separator: {
    height: BORDER_WIDTH.thin,
    backgroundColor: SEMANTIC_COLORS.border,
    marginHorizontal: SPACING.xl,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    gap: SPACING.md,
  },
  iconWell: {
    width: SIZE.icon.md + SPACING.sm,
    height: SIZE.icon.md + SPACING.sm,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: RADIUS.md,
    backgroundColor: SEMANTIC_COLORS.surfaceSunken,
  },
  icon: {
    width: SIZE.icon.md,
    height: SIZE.icon.md,
    resizeMode: "contain",
  },
  nameWell: {
    flex: 1,
    justifyContent: "center",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  actionButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingBlock: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
  },
  skeletonRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.lg,
    gap: SPACING.md,
  },
  skeletonTextBlock: {
    flex: 1,
  },
});

function mapStateToProps(state) {
  return {
    GroupsToDisplay: state.theGuideReducer.GroupsToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    activityIndicator: state.theGuideReducer.activityIndicator,
  };
}

function mapDispatchToProps(dispatch) {
  return {
    onGetGroupsToDisplay: (guide_id) => dispatch(getGroupsToDisplay(guide_id)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(Groups);
