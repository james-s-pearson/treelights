(**** Structured Text sample for Treelights tests. ****)
{attribute 'qualified_only'}
TYPE E_State : (Idle := 0, Running, Faulted) INT;
END_TYPE

TYPE ST_Recipe EXTENDS Plant.ST_Base :
STRUCT
    fSetpoint, fTolerance : REAL := 1.5E-3;
    sName : STRING[80] := 'It$'s ready';
END_STRUCT
END_TYPE

FUNCTION_BLOCK FB_Conveyor EXTENDS Plant.FB_Base IMPLEMENTS I_Drive
VAR_INPUT
    bStart, bStop : BOOL;
    aRecipes : ARRAY [0..MAX_RECIPES - 1] OF ST_Recipe;
END_VAR
VAR_OUTPUT
    bAlarm AT %QX0.1 : BOOL;
END_VAR
VAR RETAIN
    eState : E_State := E_State#Idle;
    fbDelay : TON;
    pNext : POINTER TO DINT;
    nMask : WORD := WORD#16#FF_0F;
    fbLogger : Plant.FB_Logger(THIS^);
END_VAR

// TODO: read the delay from the recipe
fbDelay(IN := bStart AND_THEN NOT bStop, PT := T#1h_2m_3.5s, Q => );

IF fbDelay.Q & (nMask.3 OR_ELSE pNext^ >= 10) THEN
    bAlarm S= TRUE;
ELSIF eState = E_State.Faulted THEN
    fbLogger.Open('drive').Write(INT_TO_STRING(-5));
END_IF

CASE eState OF
    Idle, Running: nMask := nMask MOD 2;
    3..5: RETURN;
ELSE
    FOR i := 0 TO 10 BY 2 DO
        aRecipes[i].fSetpoint := aRecipes[i].fSetpoint ** 2;
        IF i > 8 THEN EXIT; END_IF
    END_FOR
END_CASE

METHOD PUBLIC OVERRIDE Reset : BOOL
SUPER^.Reset();
Reset := TRUE;
END_METHOD
END_FUNCTION_BLOCK
