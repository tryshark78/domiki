import {initializeApp} from 'firebase/app'
import {getAuth,GoogleAuthProvider,onAuthStateChanged,signInWithPopup,signOut,connectAuthEmulator} from 'firebase/auth'
import {getDatabase,ref,get,set,update,onValue,onDisconnect,serverTimestamp,connectDatabaseEmulator} from 'firebase/database'
import config from './firebase-config.json'
const app=initializeApp(EMULATE?{projectId:'demo-domiki',apiKey:'demo',authDomain:'demo-domiki.firebaseapp.com',databaseURL:'https://demo-domiki-default-rtdb.firebaseio.com'}:config)
const auth=getAuth(app),db=getDatabase(app)
if(EMULATE){
 connectAuthEmulator(auth,'http://127.0.0.1:9198',{disableWarnings:true})
 connectDatabaseEmulator(db,'127.0.0.1',9199)
}
export const login=()=>signInWithPopup(auth,new GoogleAuthProvider())
export const logout=()=>signOut(auth)
export const observe=fn=>onAuthStateChanged(auth,u=>fn(u?.uid||null))
const path=s=>ref(db,s)
export const read=async s=>(await get(path(s))).val()
export const put=(s,v)=>set(path(s),v)
export const patch=data=>update(ref(db),data)
export const watch=(s,fn,err)=>onValue(path(s),snap=>fn(snap.val()),err)
export const drop=s=>onDisconnect(path(s)).remove()
export const time=()=>serverTimestamp()
