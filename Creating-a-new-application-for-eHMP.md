I (Sam Habiel) am writing this as a tutorial while figuring out how to write a new application for eHMP. This is a work in progress and may not be the most correct way of doing things--but it's as much as I can figure out given the state of the documentation.

# Introduction
To write an eHMP application, there are overall three steps:

 * Obtain a source of data which you will consume using the RDK
 * Create the RDK Web Service that will expose the data
 * Create the ADK Applet that will display the data

This tutorial will contain show two examples: an application to display the patients in wards; and an application to display the weather. The first uses VistA; the other has nothing to do with VistA.

## VistA Application
I wrote an RPC to get all the patients and all the beds. It's not a trivial RPC... but I luckily wrote that code before, so it was easy to convert the old code into an RPC format.

Here's the code in the routine KBANBB:
```
KBANBB ; OSE/SMH - Bed Board for eHMP;2017-08-28  11:41 AM
 ;;0.0;SAM'S INDUSTRIAL CONGLOMERATES;;
 ;
EN(wardbedjson) ; [Public] RPC - KBAN GET BEDS - Get all beds
 ; ZEXCEPT: debug
 ;
 ; .wardbedjson = local style return
 ; Ask Fileman for the list of the wards, taking out inactive ones
 ; File 42; .01 field only, "Packed Output, don't re-sort", use "B" index
 ; Screen inactive wards out using Fileman Screen on File.
 k wardbedjson
 n wards1,err
 n wardbed
 D LIST^DIC(42,"","@;.01","PQ","","","","B","S D0=Y D WIN^DGPMDDCF I 'X","","wards1","err")
 i $d(err) s $EC=",U101,"  ; we shouldn't ever have any messages - crash if so
 n wards2 ; better wards!
 m wards2=wards1("DILIST")
 n i s i=0
 for  s i=$o(wards2(i)) q:'i  do
 . n wardien s wardien=$piece(wards2(i,0),"^")
 . n roomien s roomien=0
 . for  s roomien=$o(^DG(405.4,"W",wardien,roomien)) q:'roomien  do
 . . quit:'$d(^DG(405.4,roomien,0))
 . . new bed set bed=$P(^(0),"^")
 . . new admien set admien=$o(^DGPM("ARM",roomien,0))
 . . new lodger,ptnode,edw,mot
 . . if admien d 
 . . . set lodger=^(admien) ; note naked sexy ref
 . . . set ptnode=^DGPM(admien,0)
 . . write:$g(debug) "ptnode: "_$g(ptnode),!
 . . ; Bed Message
 . . ; pt name^pt sex^adm date^lodger^bed oos?^bed oos msg^bed oss comment
 . . n bedmsg
 . . i $g(ptnode) d  ; if we have a patient, that's the bed msg
 . . . n dfn s dfn=$p(ptnode,"^",3)
 . . . s bedmsg=$p(^DPT(dfn,0),"^",1,2) ; Patient name and sex
 . . . ; s $p(bedmsg,"^",3)=$$FMTE^XLFDT($p(ptnode,"^")) ; Admission date
 . . . s $p(bedmsg,"^",3)=$$DATE^TIULS($p(ptnode,"^"),"AMTH DD@HR:MIN") ; Admission date using TIU API
 . . . s $p(bedmsg,"^",4)=$g(lodger)
 . . d  ; Out of Service Checks?
 . . . n oos s oos=$$OOS(roomien) ; 0 or 1^msg^comment
 . . . s $p(bedmsg,"^",5,7)=oos
 . . ;
 . . s wardbed($piece(wards2(i,0),"^",2),bed)=bedmsg
 ;
 ; Loop through inpatients to find patients without a bed
 ; Bed Message (reminder!)
 ; pt name^pt sex^adm date^lodger
 n i,j s (i,j)=""
 n counter s counter=0
 for  s i=$o(^DPT("CN",i)) q:i=""  for  s j=$o(^DPT("CN",i,j)) q:j=""  do
 . n admien s admien=^(j) ; Patient Movement IEN stored in Index
 . n dfn s dfn=j
 . n bed s bed=$get(^DPT(dfn,.101))
 . i bed'="" quit  ; if bed is not empty, quit!
 . s counter=counter+1
 . n wardname s wardname=^DPT(dfn,.1)
 . s wardbed(wardname,"NONE"_counter)=$p(^DPT(dfn,0),"^",1,2) ; name, sex
 . n admdate s admdate=$P(^DGPM(admien,0),"^")
 . s $p(wardbed(wardname,"NONE"_counter),"^",3)=$$DATE^TIULS(admdate,"AMTH DD@HR:MIN")
 . s $p(wardbed(wardname,"NONE"_counter),"^",4)=0 ; lodger
 ;
 ; Loop through lodgers to find lodgers without a bed
 ; Bed Message (reminder!)
 ; pt name^pt sex^adm date^lodger
 n i,j s (i,j)=""
 for  s i=$o(^DPT("LD",i)) q:i=""  for  s j=$o(^DPT("LD",i,j)) q:j=""  do
 . n admien s admien=^(j) ; Patient Movement IEN stored in Index
 . n dfn s dfn=j
 . n bed s bed=$get(^DPT(dfn,.108))
 . i bed'="" quit  ; if bed is not empty, quit!
 . s counter=counter+1
 . n wardname s wardname=^DPT(dfn,.107)
 . s wardbed(wardname,"NONE"_counter)=$p(^DPT(dfn,0),"^",1,2) ; name, sex
 . n admdate s admdate=$P(^DGPM(admien,0),"^")
 . s $p(wardbed(wardname,"NONE"_counter),"^",3)=$$DATE^TIULS(admdate,"AMTH DD@HR:MIN")
 . s $p(wardbed(wardname,"NONE"_counter),"^",4)=1 ; lodger
 ;
 n err
 D ENCODE^HMPJSON("wardbed","wardbedjson","err")
 quit
 ;
OOS(bedien) ; Is the bed out of service ; Public $$
 ; Input: bedien
 ; Output: 0 -> not out of service -> Active
 ;         1^reason -> Out of service and reason
 ;
 ; First OOS date in the inverse index is the latest
 N X S X=$O(^DG(405.4,bedien,"I","AINV",0))
 I 'X Q 0  ; if none, quit
 ;
 S X=$O(^(+X,0)) ; Then get ifn
 Q:'$d(^DG(405.4,bedien,"I",+X,0)) 0  ; confirm that entry exists
 ;
 N DGND S DGND=^(0)                 ; Out of Service Node
 N OOSD S OOSD=$P(DGND,"^")         ; Out of Service Date
 N OOSR S OOSR=$P(DGND,"^",4)       ; Out of Service Restore
 N NOW S NOW=$$NOW^XLFDT()          ; Now
 ;
 I OOSD>NOW Q 0                     ; If OOSD in future, bed is active
 ;
 ; at this point, OOSD is now or in the past.
 ; Is there a restore date less than today's date? if yes, bed is active
 I OOSR'="",OOSR<NOW Q 0
 ;
 ; at this point, we are sure that the bed is inactive.
 N reasonifn s reasonifn=$p(DGND,"^",2)
 N comment s comment=$p(DGND,"^",3)
 Q 1_"^"_$$GET1^DIQ(405.5,reasonifn,.01)_"^"_comment
```

If you call this code from direct mode, you get the following JSON:
```
VISTA>K ZZZ D EN^KBANBB(.ZZZ)

VISTA>F I=1:1 Q:'$D(ZZZ(I))  W ZZZ(I),!
{"2-INTERMED":{"A-1":"^^^^0","A-2":"^^^^0","B-1":"^^^^0","B-2":"^^^^0","C-1":"^^^^0","C-2":"^^^^0","D-1":"^^^^0
","D-2":"^^^^0","E-1":"^^^^0","E-2":"^^^^0","F-1":"^^^^0","F-2":"^^^^0","G-1":"^^^^0","G-2":"^^^^0"},"3 NORTH G
ASTRO":{"A-1":"^^^^0","A-2":"^^^^0","A-3":"^^^^0","A-4":"^^^^0","A-5":"^^^^0","B-1":"^^^^0","B-2":"^^^^0","B-3"
:"^^^^0","B-4":"^^^^0","B-5":"^^^^0","C-1":"^^^^0","C-2":"^^^^0","D-1":"^^^^0","E-1":"^^^^0","F-1":"^^^^0","F-2
":"^^^^0"},"3 NORTH GU":{"1-1":"ZZZRETFIVENINETYSEVEN,PATIENT^M^AUG 19@08:23^0^0","1-2":"^^^^0","1-3":"^^^^0","
1-4":"^^^^0","2-1":"ZZZRETFOURFORTYTHREE,PATIENT^M^AUG 19@08:35^0^0","2-2":"ZZZRETTHREENINETYONE,PATIENT^M^AUG 
19@08:37^0^0","3-1":"^^^^0","3-2":"ZZZRETFOURTWENTY,PATIENT^M^AUG 19@08:39^0^0","4-1":"^^^^0","F-2":"ZZZRETFONI
NETYFIVE,PATIENT^^AUG 19@08:28^0^0"},"3 NORTH SURG":{"AS-1":"PATIENT,DAN II^M^JUN 06@10:19^0^0","AS-10":"^^^^0"
,"AS-2":"^^^^0","AS-3":"^^^^0","AS-4":"^^^^0","AS-5":"^^^^0","AS-6":"^^^^0","AS-7":"^^^^0","AS-8":"^^^^0","AS-9
":"^^^^0"},"3E NORTH":{"104-5":"ALPHATEST,NEW ONE^M^MAR 10@15:08^0^0","3E-100-1":"EIGHT,INPATIENT^M^APR 03@11:2...
```

