cd "D:/Research Website/08-Khoj/subah-29/med-up"; mkdir -p check-mcc
node "D:/Research Website/08-Khoj/hol.mjs" "https://mcc.admissions.nic.in/Applicant/Handler/ViewInstituteProfileDetailsDynamic.ashx?boardId=140012621&InstituteId=701243" check-mcc/check-701243.html | tail -2
for i in 200299 902823 903362 200552 902814 200286 200298 200473 902815 200492 200556 200553 902861 902860 200490 200570 902813 200549 200563 904370 200297 200291; do
node "D:/Research Website/08-Khoj/hol.mjs" "https://mcc.admissions.nic.in/Applicant/Handler/ViewInstituteProfileDetailsDynamic.ashx?boardId=140032621&InstituteId=$i" check-mcc/check-$i.html | tail -2
done; echo DONE
