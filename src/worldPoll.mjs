export const worldTimeout=4100
export const liveWindow=3500

// A healthy guest normally polls every 25–665 ms. Give one stalled snapshot
// a chance to recover inside the existing live window. The next poll goes
// through send() again, with current input, a new seq and the full deadline.
// Never shorten a command, a retry or a poll on an already slow link.
export function guestPollTimeout(age,latency,failures,command){
 if(failures||command||!(latency>0))return worldTimeout
 const wait=Math.max(1600,Math.ceil(latency*3))
 // Allow for the first 135 ms backoff, scheduling and a normal round trip.
 const reserve=300+Math.max(400,latency)
 return age+wait+reserve<liveWindow?wait:worldTimeout
}
