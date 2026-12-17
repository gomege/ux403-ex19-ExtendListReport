@AbapCatalog.sqlViewName: 'ZCDSUX403BDFT00'
@AbapCatalog.compiler.compareFilter: true
@AccessControl.authorizationCheck: #CHECK
@EndUserText.label: 'UX403 List Report Extension'
@Metadata.allowExtensions: true
@OData.publish: true
@Search.searchable: true

define view ZCDS_UX403_BDFT_00
  as select from SEPM_I_SalesOrder
{
      @Search.defaultSearchElement: true
  key SalesOrder                     as SalesOrderID,

      @Search.defaultSearchElement: true
      _Customer.BusinessPartner      as CustomerID,

      @Search.defaultSearchElement: true
      _Customer.CompanyName          as CustomerName,

      @Semantics.amount.currencyCode: 'CurrencyCode'
      GrossAmountInTransacCurrency   as GrossAmount,

      @Semantics.amount.currencyCode: 'CurrencyCode'
      NetAmountInTransactionCurrency as NetAmount,

      @Semantics.currencyCode: true
      TransactionCurrency            as CurrencyCode
}
