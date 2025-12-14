@echo off
setlocal ENABLEDELAYEDEXPANSION

REM List of model names
set models=BaseUnit Currency Customer DeliveryMethod DocumentType Incoterm MaterialGroup MaterialType MovementType PaymentTerm PolicyRawMat PurchaseGroup Region ReturnReason StockType TaxCode UnitCategory UnitPrice Category ConditionType ConversionUnit EmailTemplate

REM Base folder where all dialogs will be created
set baseFolder=SettingDialogComponents

REM Loop through each model
for %%M in (%models%) do (
    set "model=%%M"
    set "folderName=%baseFolder%\!model!Dialog"
    set "fileName=!model!Dialog.tsx"

    echo Creating folder: !folderName!
    mkdir "!folderName!" 2>nul

    echo Creating empty TSX file: !folderName!\!fileName!
    break > "!folderName!\!fileName!"
)

echo.
echo ✅ All empty .tsx dialog files created successfully.
pause
