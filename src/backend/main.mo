import Map "mo:core/Map";

import UsersLib "lib/users";
import EventsLib "lib/events";
import CoinsLib "lib/coins";
import OrdersLib "lib/orders";
import MatchesLib "lib/matches";
import BooksLib "lib/books";
import LFLib "lib/lostfound";
import ProductsLib "lib/products";
import MentorsLib "lib/mentors";
import NotifsLib "lib/notifications";

import UsersApi "mixins/users-api";
import EventsApi "mixins/events-api";
import CoinsApi "mixins/coins-api";
import OrdersApi "mixins/orders-api";
import MatchesApi "mixins/matches-api";
import BooksApi "mixins/books-api";
import LFApi "mixins/lostfound-api";
import ProductsApi "mixins/products-api";
import MentorsApi "mixins/mentors-api";
import NotifsApi "mixins/notifications-api";

actor {
  // --- Stable state ---
  let users : UsersLib.UserMap = Map.empty();
  let events : EventsLib.EventMap = Map.empty();
  let rsvps : EventsLib.RsvpMap = Map.empty();
  let coinTxs : CoinsLib.CoinTxMap = Map.empty();
  let orders : OrdersLib.OrderMap = Map.empty();
  let matches : MatchesLib.MatchMap = Map.empty();
  let messages : MatchesLib.MessageMap = Map.empty();
  let firstMessageSent : Map.Map<Text, Bool> = Map.empty();
  let books : BooksLib.BookMap = Map.empty();
  let lostFoundItems : LFLib.LostFoundMap = Map.empty();
  let products : ProductsLib.ProductMap = Map.empty();
  let mentors : MentorsLib.MentorMap = Map.empty();
  let notifications : NotifsLib.NotificationMap = Map.empty();

  // --- Mixin composition ---
  include UsersApi(users, coinTxs);
  include EventsApi(events, rsvps, users, coinTxs);
  include CoinsApi(coinTxs, users);
  include OrdersApi(orders, users, coinTxs);
  include MatchesApi(matches, messages, users, coinTxs, notifications, firstMessageSent);
  include BooksApi(books, users, coinTxs, notifications);
  include LFApi(lostFoundItems, users, coinTxs, notifications);
  include ProductsApi(products, users, events, coinTxs);
  include MentorsApi(mentors);
  include NotifsApi(notifications);
};
