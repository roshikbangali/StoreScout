import { createProfileStore } from './profile';
import { open } from '@op-engineering/op-sqlite';
import { createVisitRepository } from './visitRepository';
import { createLocalReceiver } from './receiver';

const connect = name => {
  let db;
  return async (sql, args) => {
    db ??= open({ name });
    return db.execute(sql, args);
  };
};
const local = connect('visits.sqlite');
export const profileStore = createProfileStore(local);
export const visits = createVisitRepository(local);

export const sendVisit = createLocalReceiver(connect('receiver.sqlite'));
