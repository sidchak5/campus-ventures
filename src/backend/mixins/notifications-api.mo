import Time "mo:core/Time";
import Principal "mo:core/Principal";
import NotifTypes "../types/notifications";
import Common "../types/common";
import NotifsLib "../lib/notifications";

mixin (notifications : NotifsLib.NotificationMap) {

  func notifsMakeId(prefix : Text, ts : Int) : Common.ItemId {
    prefix # "-" # ts.toText();
  };

  public shared ({ caller }) func addNotification(
    userId : Common.UserId,
    notifType : NotifTypes.NotificationType,
    message : Text,
    refId : Text,
  ) : async NotifTypes.Notification {
    let ts = Time.now();
    let id = notifsMakeId("notif", ts) # "-" # userId.toText();
    let notif : NotifTypes.Notification = { id; userId; notifType; message; read = false; timestamp = ts; refId };
    NotifsLib.addNotification(notifications, notif);
  };

  public query ({ caller }) func getUserNotifications() : async [NotifTypes.Notification] {
    NotifsLib.getUserNotifications(notifications, caller);
  };

  public shared ({ caller }) func markNotificationRead(id : Common.ItemId) : async Bool {
    switch (NotifsLib.markNotificationRead(notifications, id, caller)) {
      case null false;
      case (?_) true;
    };
  };

  public query ({ caller }) func getUnreadCount() : async Nat {
    NotifsLib.getUnreadCount(notifications, caller);
  };

  public shared ({ caller }) func clearNotifications() : async () {
    NotifsLib.clearNotifications(notifications, caller);
  };
};
