export type AuthRoutes = {
  Welcome: undefined;
  SignIn: undefined;
  RequestAccess: undefined;
  RequestSubmitted: {reference: string};
};

export type PortalTabs = {Home: undefined; Activity: undefined; Wallet: undefined; Outlets: undefined; Profile: undefined};

export type WorkRoutes = {
  Tabs: undefined;
  Collections: undefined;
  CollectionDetail: {id: string};
  PickupRoute: {id: string};
  SubmitHandover: undefined;
  Handovers: undefined;
  Reconciliation: undefined;
  HandoverDetail: {id: string};
  Team: undefined;
  Notifications: undefined;
};
