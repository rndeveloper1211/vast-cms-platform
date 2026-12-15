import {AxiosError, type AxiosAdapter, type AxiosResponse} from 'axios';
import {
  createDemoCmsApi,
  type ActivityItem,
  type Collection,
  type Handover,
  type Role,
  type Session,
  type Snapshot,
} from '../api/client';

export const demoCredentials = {
  Distributor: {mobile: '9000000101', password: 'VastDemo@101', name: 'Aarav Sharma'},
  RCE: {mobile: '9000000102', password: 'VastDemo@102', name: 'Rohan Gupta'},
  CE: {mobile: '9000000103', password: 'VastDemo@103', name: 'Rahul Sharma'},
} satisfies Partial<Record<Role, {mobile: string; password: string; name: string}>>;

export const handoverFixtures = ['Amount changed', 'Handover error once', 'Handover timeout once'] as const;
export type FixtureMode = 'Standard' | 'Empty' | 'Error once' | (typeof handoverFixtures)[number];

const seedCollections: Collection[] = [
  {id: 'COL-101', merchant: 'Vishal Megamart', amount: 5000, status: 'Collected', latitude: 27.8225, longitude: 75.0253, address: 'Power House Rd, near Soni Medical, Laxmangarh, Rajasthan 332311'},
  {id: 'COL-102', merchant: 'Gupta General Store', amount: 3500, status: 'Collected', latitude: 28.6208, longitude: 77.2183, address: 'Paharganj, New Delhi'},
  {id: 'COL-103', merchant: 'Amit Traders', amount: 4000, status: 'Pending', latitude: 28.6280, longitude: 77.2065, address: 'Karol Bagh, New Delhi'},
  {id: 'COL-104', merchant: 'Patel Wholesale', amount: 2500, status: 'Collected', latitude: 28.5977, longitude: 77.2311, address: 'Lodhi Road, New Delhi'},
  {id: 'COL-105', merchant: 'Mehta Provisions', amount: 1500, status: 'Collected', latitude: 28.6353, longitude: 77.2249, address: 'Civil Lines, New Delhi'},
  {id: 'COL-106', merchant: 'Singh Retail', amount: 2000, status: 'Pending', latitude: 28.6507, longitude: 77.2334, address: 'Shastri Nagar, New Delhi'},
];
const seedDate = 'Today, 10:05 AM';

export function createMockCms(getAccessToken: () => string | undefined) {
  const collections = seedCollections.map(item => ({...item}));
  const handovers: Handover[] = [];
  const activity: ActivityItem[] = [
    {id: 'ACT-100', title: 'Cash handover', detail: 'Previous cash handover', date: seedDate, status: 'Pending'},
  ];
  const sessions = new Map<string, Role>();
  let counter = 100;
  let mode: FixtureMode = 'Standard';
  let failNextLoad = false;
  let handoverFixture: FixtureMode = 'Standard';

  const nextId = (prefix: string) => prefix + '-' + ++counter;
  const now = () => 'Today, ' + new Date().toLocaleTimeString('en-IN', {hour: '2-digit', minute: '2-digit'});
  const total = (items: {amount: number}[]) => items.reduce((sum, item) => sum + item.amount, 0);

  function snapshot(role: Role, empty = false): Snapshot {
    const collected = collections.filter(item => item.status !== 'Pending');
    const paid = handovers.filter(item => item.status === 'Reconciled');
    const wallet = role === 'RCE' ? total(collected) - total(handovers) : 48250 + total(paid);
    const ledger = role === 'RCE'
      ? [
        ...handovers.map(item => ({id: item.id, title: 'Cash handover', amount: -item.amount, date: item.date})),
        ...collected.map(item => ({id: item.id, title: item.merchant, amount: item.amount, date: seedDate})),
      ]
      : [
        ...paid.map(item => ({id: item.id, title: 'Handover reconciled', amount: item.amount, date: item.date})),
        {id: 'LED-100', title: 'Opening CMS balance', amount: 48250, date: 'Today, 09:00 AM'},
      ];
    return {
      walletBalance: empty ? 0 : wallet,
      today: empty
        ? {assigned: 0, collectedCount: 0, collected: 0, pending: 0, reconciled: 0}
        : {
          assigned: collections.length,
          collectedCount: collected.length,
          collected: 20300 + total(collected),
          pending: role === 'RCE' ? total(collected) - total(handovers) : total(collected) - total(paid),
          reconciled: 20300 + total(paid),
        },
      collections: empty ? [] : collections.map(item => ({...item})),
      handovers: empty ? [] : handovers.map(item => ({...item, collectionIds: [...item.collectionIds]})),
      ledger: empty ? [] : ledger,
      activity: empty ? [] : activity.map(item => ({...item})),
      team: empty ? [] : [{id: 'RCE-01', name: demoCredentials.RCE.name, assigned: collections.length}],
    };
  }

  const adapter: AxiosAdapter = async config => {
    await new Promise<void>(resolve => setTimeout(resolve, 420));
    const respond = <T>(data: T, status = 200): AxiosResponse<T> => ({
      config, data, headers: {}, status, statusText: status < 400 ? 'OK' : 'Request failed',
    });
    const reject = (message: string, status: number): never => {
      throw new AxiosError(message, status < 500 ? 'ERR_BAD_REQUEST' : 'ERR_BAD_RESPONSE',
        config, undefined, respond({message}, status));
    };
    const method = config.method;
    const path = config.url ?? '';
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;

    if (method === 'post' && path === '/auth/sign-in') {
      if (!Number.isFinite(body?.latitude) || !Number.isFinite(body?.longitude)) {
        return reject('Location is required to sign in.', 400);
      }
      const role = (Object.keys(demoCredentials) as (keyof typeof demoCredentials)[]).find(key => {
        const account = demoCredentials[key];
        return account.mobile === body?.mobile && account.password === body?.password;
      });
      if (!role) {
        return reject('Mobile number or password is incorrect.', 401);
      }
      const accessToken = nextId('demo-session');
      sessions.set(accessToken, role);
      return respond<Session>({name: demoCredentials[role].name, role, accessToken});
    }
    if (method === 'post' && path === '/access-requests') {
      if (!body?.fullName?.trim() || !/^\d{10}$/.test(body?.mobile ?? '') ||
          !body?.organizationCode?.trim() || !['Distributor', 'RCE'].includes(body?.role)) {
        return reject('Enter the requested access details.', 400);
      }
      return respond({reference: nextId('REQ')}, 201);
    }

    const header = config.headers.get('Authorization');
    const role = typeof header === 'string' ? sessions.get(header.slice(7)) : undefined;
    if (!role) {
      return reject('Sign in to continue.', 401);
    }
    if (method === 'get' && path === '/cms/snapshot') {
      if (failNextLoad) {
        failNextLoad = false;
        return reject('Could not load CMS data. Try again.', 503);
      }
      return respond(snapshot(role, mode === 'Empty'));
    }

    const recordMatch = /^\/cms\/collections\/([^/]+)\/record$/.exec(path);
    if (method === 'post' && recordMatch) {
      if (role !== 'RCE') {
        return reject('Only an RCE can record a collection.', 403);
      }
      const item = collections.find(collection => collection.id === decodeURIComponent(recordMatch[1]));
      if (!item || item.status !== 'Pending') {
        return reject('This collection was already recorded or is unavailable.', 409);
      }
      item.status = 'Collected';
      activity.unshift({id: nextId('ACT'), title: item.merchant, detail: 'Collection recorded', date: now(), status: 'Collected'});
      return respond(snapshot(role));
    }

    if (method === 'post' && path === '/cms/handovers') {
      if (role !== 'RCE') {
        return reject('Only an RCE can submit a handover.', 403);
      }
      const ids: unknown = body?.collectionIds;
      if (!Array.isArray(ids) || !ids.length || new Set(ids).size !== ids.length) {
        return reject('Select available collections to hand over.', 400);
      }
      const items = collections.filter(item => item.status === 'Collected' && ids.includes(item.id));
      if (items.length !== ids.length) {
        return reject('Collections changed or were already handed over. Review the new total.', 409);
      }
      const scenario = handoverFixture;
      handoverFixture = 'Standard';
      if (scenario === 'Amount changed') {
        items[0].amount += 100;
      }
      if (body.expectedAmount !== undefined && body.expectedAmount !== total(items)) {
        return reject('The available amount changed. Review the updated total before submitting.', 422);
      }
      if (scenario === 'Handover error once') {
        return reject('Could not submit the handover. Try again.', 429);
      }
      const handover: Handover = {id: nextId('HO'), collectionIds: items.map(item => item.id), amount: total(items), status: 'Pending', date: now()};
      items.forEach(item => {item.status = 'Handed over';});
      handovers.unshift(handover);
      activity.unshift({id: handover.id, title: 'Cash handover', detail: handover.id, date: handover.date, status: 'Pending'});
      if (scenario === 'Handover timeout once') {
        throw new AxiosError('The response timed out after submission.', 'ECONNABORTED', config);
      }
      return respond(snapshot(role), 201);
    }

    const reconcileMatch = /^\/cms\/handovers\/([^/]+)\/reconcile$/.exec(path);
    if (method === 'post' && reconcileMatch) {
      if (role !== 'Distributor') {
        return reject('Only a Distributor can reconcile a handover.', 403);
      }
      const handover = handovers.find(item => item.id === decodeURIComponent(reconcileMatch[1]));
      if (!handover || handover.status !== 'Pending') {
        return reject('This handover was already reconciled or is unavailable.', 409);
      }
      handover.status = 'Reconciled';
      collections.forEach(item => {
        if (handover.collectionIds.includes(item.id)) {
          item.status = 'Reconciled';
        }
      });
      const event = activity.find(item => item.id === handover.id);
      if (event) {
        event.status = 'Reconciled';
        event.title = 'Cash handover reconciled';
      }
      return respond(snapshot(role));
    }

    return reject('Demo endpoint unavailable.', 404);
  };

  return {
    api: createDemoCmsApi({baseURL: 'https://demo.invalid', getAccessToken}, adapter),
    configure(nextMode: FixtureMode) {
      mode = nextMode;
      failNextLoad = nextMode === 'Error once';
      handoverFixture = nextMode;
    },
    revoke(token: string) {
      sessions.delete(token);
    },
    authorize(token: string, role: Role) {
      sessions.set(token, role);
    },
  };
}
