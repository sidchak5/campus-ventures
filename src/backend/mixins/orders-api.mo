import Time "mo:core/Time";
import Principal "mo:core/Principal";
import OrderTypes "../types/orders";
import CoinTypes "../types/coins";
import Common "../types/common";
import OrdersLib "../lib/orders";
import CoinsLib "../lib/coins";
import UsersLib "../lib/users";

mixin (
  orders : OrdersLib.OrderMap,
  users : UsersLib.UserMap,
  coinTxs : CoinsLib.CoinTxMap,
) {
  var _orderCounter : Nat = 0;

  public shared ({ caller }) func createOrder(
    items : [OrderTypes.OrderItem],
    total : Float,
    deliveryAddress : Text,
    phone : Text,
  ) : async OrderTypes.Order {
    _orderCounter += 1;
    let id = "ord-" # caller.toText() # "-" # debug_show(_orderCounter);
    let now = Time.now();
    let order = OrdersLib.createOrder(orders, id, caller, items, total, deliveryAddress, phone, now);
    // Award +10 coins for placing order
    let txId = "ord-coins-" # id;
    let tx : CoinTypes.CoinTx = {
      id = txId;
      userId = caller;
      action = #order;
      amount = 10;
      timestamp = now;
      refId = id;
    };
    ignore CoinsLib.addCoinTx(coinTxs, users, tx);
    order;
  };

  public query func getOrder(id : Common.ItemId) : async ?OrderTypes.Order {
    OrdersLib.getOrder(orders, id);
  };

  public query ({ caller }) func getUserOrders() : async [OrderTypes.Order] {
    OrdersLib.getUserOrders(orders, caller);
  };

  public shared ({ caller }) func updateOrderStatus(
    id : Common.ItemId,
    status : OrderTypes.OrderStatus,
  ) : async ?OrderTypes.Order {
    OrdersLib.updateOrderStatus(orders, id, status, Time.now());
  };

  public query func getAllOrders() : async [OrderTypes.Order] {
    OrdersLib.getAllOrders(orders);
  };
};
