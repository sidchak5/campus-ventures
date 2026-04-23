import Map "mo:core/Map";
import List "mo:core/List";
import Int "mo:core/Int";
import Types "../types/lostfound";
import Common "../types/common";

module {
  public type LostFoundMap = Map.Map<Common.ItemId, Types.LostFoundItem>;

  public func addLostFoundItem(
    items : LostFoundMap,
    id : Common.ItemId,
    userId : Common.UserId,
    title : Text,
    description : Text,
    location : Text,
    date : Text,
    itemType : Types.LostFoundType,
    createdAt : Common.Timestamp,
  ) : Types.LostFoundItem {
    let item : Types.LostFoundItem = {
      id;
      userId;
      title;
      description;
      location;
      date;
      itemType;
      status = #open;
      claimedBy = null;
      createdAt;
    };
    items.add(id, item);
    item;
  };

  public func getLostFoundItem(items : LostFoundMap, id : Common.ItemId) : ?Types.LostFoundItem {
    items.get(id);
  };

  public func getAllLostFoundItems(items : LostFoundMap) : [Types.LostFoundItem] {
    let result = List.empty<Types.LostFoundItem>();
    for ((_, i) in items.entries()) {
      result.add(i);
    };
    let arr = result.toArray();
    arr.sort(func(a : Types.LostFoundItem, b : Types.LostFoundItem) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt)
    });
  };

  public func getLostFoundByType(items : LostFoundMap, itemType : Types.LostFoundType) : [Types.LostFoundItem] {
    let result = List.empty<Types.LostFoundItem>();
    for ((_, i) in items.entries()) {
      let matches = switch (itemType) {
        case (#lost) { switch (i.itemType) { case (#lost) true; case _ false } };
        case (#found) { switch (i.itemType) { case (#found) true; case _ false } };
      };
      if (matches) result.add(i);
    };
    result.toArray();
  };

  public func claimLostFoundItem(
    items : LostFoundMap,
    id : Common.ItemId,
    claimedBy : Common.UserId,
  ) : ?Types.LostFoundItem {
    switch (items.get(id)) {
      case null null;
      case (?existing) {
        if (existing.status != #open) return null;
        let updated = {
          existing with
          claimedBy = ?claimedBy;
          status = #resolved;
        };
        items.add(id, updated);
        ?updated;
      };
    };
  };
};
