import Map "mo:core/Map";
import List "mo:core/List";
import Int "mo:core/Int";
import Principal "mo:core/Principal";
import Types "../types/notifications";
import Common "../types/common";

module {
  public type NotificationMap = Map.Map<Common.ItemId, Types.Notification>;

  public func addNotification(
    notifications : NotificationMap,
    notif : Types.Notification,
  ) : Types.Notification {
    notifications.add(notif.id, notif);
    notif;
  };

  public func getUserNotifications(
    notifications : NotificationMap,
    userId : Common.UserId,
  ) : [Types.Notification] {
    let result = List.empty<Types.Notification>();
    for ((_, n) in notifications.entries()) {
      if (Principal.equal(n.userId, userId)) {
        result.add(n);
      };
    };
    let arr = result.toArray();
    arr.sort(func(a : Types.Notification, b : Types.Notification) : { #less; #equal; #greater } {
      Int.compare(b.timestamp, a.timestamp)
    });
  };

  public func markNotificationRead(
    notifications : NotificationMap,
    id : Common.ItemId,
    userId : Common.UserId,
  ) : ?Types.Notification {
    switch (notifications.get(id)) {
      case null null;
      case (?existing) {
        if (not Principal.equal(existing.userId, userId)) return null;
        let updated = { existing with read = true };
        notifications.add(id, updated);
        ?updated;
      };
    };
  };

  public func getUnreadCount(notifications : NotificationMap, userId : Common.UserId) : Nat {
    var count = 0;
    for ((_, n) in notifications.entries()) {
      if (Principal.equal(n.userId, userId) and not n.read) {
        count += 1;
      };
    };
    count;
  };

  public func clearNotifications(notifications : NotificationMap, userId : Common.UserId) {
    let toUpdate = List.empty<Types.Notification>();
    for ((_, n) in notifications.entries()) {
      if (Principal.equal(n.userId, userId) and not n.read) {
        toUpdate.add(n);
      };
    };
    for (n in toUpdate.values()) {
      notifications.add(n.id, { n with read = true });
    };
  };
};
