import Map "mo:core/Map";
import List "mo:core/List";
import Int "mo:core/Int";
import Principal "mo:core/Principal";
import Types "../types/orders";
import Common "../types/common";

module {
  public type OrderMap = Map.Map<Common.ItemId, Types.Order>;

  public func createOrder(
    orders : OrderMap,
    id : Common.ItemId,
    userId : Common.UserId,
    items : [Types.OrderItem],
    total : Float,
    deliveryAddress : Text,
    phone : Text,
    createdAt : Common.Timestamp,
  ) : Types.Order {
    let order : Types.Order = {
      id;
      userId;
      items;
      total;
      status = #pending;
      deliveryAddress;
      phone;
      createdAt;
      updatedAt = createdAt;
    };
    orders.add(id, order);
    order;
  };

  public func getOrder(orders : OrderMap, id : Common.ItemId) : ?Types.Order {
    orders.get(id);
  };

  public func getUserOrders(orders : OrderMap, userId : Common.UserId) : [Types.Order] {
    let filtered = List.empty<Types.Order>();
    for ((_, order) in orders.entries()) {
      if (Principal.equal(order.userId, userId)) {
        filtered.add(order);
      };
    };
    let arr = filtered.toArray();
    arr.sort(func(a, b) = Int.compare(b.createdAt, a.createdAt));
  };

  public func updateOrderStatus(
    orders : OrderMap,
    id : Common.ItemId,
    status : Types.OrderStatus,
    updatedAt : Common.Timestamp,
  ) : ?Types.Order {
    switch (orders.get(id)) {
      case null null;
      case (?order) {
        let updated = { order with status; updatedAt };
        orders.add(id, updated);
        ?updated;
      };
    };
  };

  public func getAllOrders(orders : OrderMap) : [Types.Order] {
    let arr = orders.values().toArray();
    arr.sort(func(a, b) = Int.compare(b.createdAt, a.createdAt));
  };
};
