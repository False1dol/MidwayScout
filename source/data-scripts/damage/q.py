import pickle,numpy as np
w,c=pickle.load(open('w.pkl','rb'))
for a in sorted(w): 
    if a[0]=='a' and (a[1].startswith(('event_','item_','support','eldritch'))): print(a[1],c[a],(100*w[a]).round(1))
