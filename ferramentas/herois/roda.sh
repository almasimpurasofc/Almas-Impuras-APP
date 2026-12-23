. ve/bin/activate; export HF_HOME=$PWD/hf HF_HUB_OFFLINE=1
[ -n "$S" ] && python seg.py $S > seg.log 2>&1
python camadas.py $A > c1.log 2>&1 & python camadas.py $B > c2.log 2>&1 & wait
python folha.py $A $B; echo fim
