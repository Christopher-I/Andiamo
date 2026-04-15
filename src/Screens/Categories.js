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
  getCategoriesToDisplay,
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

class Categories extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visiblePrompt: false,
      category_name: "",
      add: true,
      defaultCategory: "",
    };
  }

  componentDidMount() {
    const { navigation } = this.props;
    navigation.setOptions({
      title: "Categories",
      headerTintColor: SEMANTIC_COLORS.accent,
      headerBackTitle: "",
      headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <Pressable
          onPress={() => this.showPrompt(true, null, this)}
          accessibilityRole="button"
          accessibilityLabel="Add category"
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

  deleteCategory = (item) => {
    Alert.alert(
      "Delete category?",
      "This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => this._deleteCategory(item) },
      ],
      { cancelable: true }
    );
  };

  _category = null;
  _category_obj = null;

  showPrompt = (add, category, _this) => {
    _this._category_obj = category;
    if (category != null) _this._category = category.name;
    if (add) {
      _this.setState({ visiblePrompt: true, add: add, defaultCategory: "" });
    } else {
      _this.setState({
        visiblePrompt: true,
        add: add,
        defaultCategory: category.name,
      });
    }
  };

  _deleteCategory = (category) => {
    this.props.Guide.deleteCategory(category);
    this.props.onGetCategoriesToDisplay(this.props.guide_id);

    const refresh_method = this.route?.params?.refresh_method;
    if (refresh_method != null) {
      const gtd = this.props.Guide.getCategoriesToDisplay();
      refresh_method(gtd);
    }
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
  };

  addEditCategory = () => {
    if (this.state.add == true) {
      this.props.Guide.addCategory(this.state.category_name);
    } else {
      this._category_obj.value.name = this.state.category_name;
      this.props.Guide.modifyCategory(this._category_obj.value, this._category_obj.value);
    }
    this.props.onGetCategoriesToDisplay(this.props.guide_id);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.setState({ visiblePrompt: false });

    const refresh_method = this.props.route?.params?.refresh_method;
    if (refresh_method != null) {
      const gtd = this.props.Guide.onGetCategoriesToDisplay();
      refresh_method(gtd);
    }
  };

  catTextChanged = (text) => {
    this.setState({ category_name: text });
  };

  chooseItemIcon = (category) => {
    this._category_obj = category;
    this.props.navigation.navigate("IconsDialog", {
      callback: this.chooseItemIconCallback,
    });
  };

  chooseItemIconCallback = (icon) => {
    this._category_obj.value.poi_img = icon.id;
    this._category_obj.value.url = icon.value;
    this.props.Guide.modifyCategory(
      this._category_obj.value,
      this._category_obj.value
    );
    this.props.onGetCategoriesToDisplay(this.props.guide_id);
  };

  renderSeparator = () => <View style={styles.separator} />;

  renderItem = ({ item }) => {
    const poiImage = Place.getItemPOIImage(item.value);
    const imageIsString = typeof poiImage === "string";

    return (
      <View style={styles.row}>
        <Pressable
          onPress={() => this.chooseItemIcon(item)}
          accessibilityRole="button"
          accessibilityLabel={`Change icon for ${item.name}`}
          style={styles.iconWell}
          hitSlop={8}
        >
          {imageIsString ? (
            <Image
              style={styles.icon}
              source={{ uri: poiImage }}
            />
          ) : (
            <Image style={styles.icon} source={poiImage} />
          )}
        </Pressable>

        <Pressable
          onPress={() => this.chooseItemIcon(item)}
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
            onPress={() => this.deleteCategory(item)}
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
      title="No categories yet"
      description="Categories help you group places in this guide. Tap the plus button above to create your first one."
      actionLabel="Add category"
      onAction={() => this.showPrompt(true, null, this)}
    />
  );

  render() {
    const { CategoriesToDisplay, activityIndicator } = this.props;
    const isLoading = activityIndicator === true;
    const isEmpty = !isLoading && (!CategoriesToDisplay || CategoriesToDisplay.length === 0);

    return (
      <Screen padded={false} keyboardAvoiding={false}>
        <Prompt
          title={this.state.add == true ? "Add category" : "Rename category"}
          defaultValue={this.state.defaultCategory}
          inputPlaceholder=""
          submitButtonText="Save"
          cancelButtonText="Cancel"
          primaryColor={SEMANTIC_COLORS.accent}
          placeholder="Category name"
          isVisible={this.state.visiblePrompt}
          onChangeText={(text) => this.catTextChanged(text)}
          onCancel={() => this.setState({ visiblePrompt: false })}
          onSubmit={() => this.addEditCategory()}
        />

        {isLoading ? (
          this.renderLoading()
        ) : isEmpty ? (
          this.renderEmpty()
        ) : (
          <FlatList
            data={CategoriesToDisplay}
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
    CategoriesToDisplay: state.theGuideReducer.CategoriesToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    activityIndicator: state.theGuideReducer.activityIndicator,
  };
}

function mapDispatchToProps(dispatch) {
  return {
    onGetCategoriesToDisplay: (guide_id) =>
      dispatch(getCategoriesToDisplay(guide_id)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(Categories);
