import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Blob "mo:core/Blob";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

actor {
  // Mixin for authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Mixin for blob storage
  include MixinStorage();

  // Type definitions
  public type UserProfile = {
    principalId : Principal;
    displayName : Text;
    profilePic : ?Storage.ExternalBlob;
    status : Text;
  };

  module UserProfile {
    public func compare(p1 : UserProfile, p2 : UserProfile) : Order.Order {
      Principal.compare(p1.principalId, p2.principalId);
    };
  };

  public type Message = {
    id : Nat;
    sender : Principal;
    recipient : Principal;
    content : Text;
    timestamp : Time.Time;
    media : ?Storage.ExternalBlob;
  };

  public type Story = {
    id : Nat;
    owner : Principal;
    content : Storage.ExternalBlob;
    timestamp : Time.Time;
  };

  // Persistent state
  let userProfiles = Map.empty<Principal, UserProfile>();
  let messages = Map.empty<Nat, Message>();
  let stories = Map.empty<Nat, Story>();
  let contacts = Map.empty<Principal, Set.Set<Principal>>();
  var messageCounter : Nat = 0;

  // User Profile Management - Required by frontend

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Additional profile management functions

  public shared ({ caller }) func createUserProfile(displayName : Text, status : Text, profilePic : ?Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };
    if (userProfiles.containsKey(caller)) {
      Runtime.trap("Profile already exists");
    };
    let profile : UserProfile = {
      principalId = caller;
      displayName;
      profilePic;
      status;
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func updateUserProfile(displayName : Text, status : Text, profilePic : ?Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };
    switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Profile does not exist") };
      case (?_) {
        let updatedProfile : UserProfile = {
          principalId = caller;
          displayName;
          profilePic;
          status;
        };
        userProfiles.add(caller, updatedProfile);
      };
    };
  };

  public query ({ caller }) func getAllUserProfiles() : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view all profiles");
    };
    userProfiles.values().toArray().sort();
  };

  // Messaging

  public shared ({ caller }) func sendMessage(recipient : Principal, content : Text, media : ?Storage.ExternalBlob) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };
    if (not userProfiles.containsKey(recipient)) {
      Runtime.trap("Recipient does not exist");
    };

    let messageId = messageCounter;
    messageCounter += 1;

    let message : Message = {
      id = messageId;
      sender = caller;
      recipient;
      content;
      timestamp = Time.now();
      media;
    };

    messages.add(messageId, message);
    messageId;
  };

  public query ({ caller }) func getMessages(otherUser : Principal) : async [Message] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view messages");
    };
    messages.values().toArray().filter(
      func(message) {
        (message.sender == caller and message.recipient == otherUser) or
        (message.sender == otherUser and message.recipient == caller);
      }
    );
  };

  // Stories

  public shared ({ caller }) func postStory(content : Storage.ExternalBlob) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can post stories");
    };
    let storyId = messageCounter;
    messageCounter += 1;

    let story : Story = {
      id = storyId;
      owner = caller;
      content;
      timestamp = Time.now();
    };
    stories.add(storyId, story);
    storyId;
  };

  public query ({ caller }) func getStories(user : Principal) : async [Story] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stories");
    };
    // Check if caller is in the user's contacts or is the user themselves or is admin
    let isContact = switch (contacts.get(user)) {
      case (null) { false };
      case (?contactSet) { contactSet.contains(caller) };
    };
    if (caller != user and not isContact and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view stories of contacts");
    };
    stories.values().toArray().filter(func(story) { story.owner == user });
  };

  public query ({ caller }) func getAllStories() : async [Story] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stories");
    };
    // Filter stories to only show from contacts
    let userContacts = switch (contacts.get(caller)) {
      case (null) { Set.empty<Principal>() };
      case (?contactSet) { contactSet };
    };
    stories.values().toArray().filter(
      func(story) {
        story.owner == caller or userContacts.contains(story.owner);
      }
    ).sort(
      func(a, b) { Int.compare(b.timestamp, a.timestamp) }
    );
  };

  // Contacts

  public shared ({ caller }) func addContact(contact : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add contacts");
    };
    if (not userProfiles.containsKey(contact)) {
      Runtime.trap("Contact user does not exist");
    };
    switch (contacts.get(caller)) {
      case (null) {
        let newContactSet = Set.singleton(contact);
        contacts.add(caller, newContactSet);
      };
      case (?existingContacts) {
        existingContacts.add(contact);
      };
    };
  };

  public shared ({ caller }) func removeContact(contact : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove contacts");
    };
    switch (contacts.get(caller)) {
      case (null) { Runtime.trap("No contacts found") };
      case (?existingContacts) {
        existingContacts.remove(contact);
      };
    };
  };

  public query ({ caller }) func getContacts() : async [Principal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view contacts");
    };
    switch (contacts.get(caller)) {
      case (null) { [] };
      case (?contactSet) { contactSet.values().toArray() };
    };
  };
};
