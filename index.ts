import {
  Grid,
  VirtualScroll,
  Edit,
  Toolbar,
  Sort,
  Filter,
  Reorder,
  Group,
} from '@syncfusion/ej2-grids';
import { CustomDataAdaptor, DataManager } from '@syncfusion/ej2-data';
import { FetchOption } from '@syncfusion/ej2-data';

type OrderByField = 'Id' | 'Name' | 'Address' | 'Phone' | 'ModifiedDate';
type OrderDirection = 'asc' | 'desc';

function generateData(
  count: number,
  skip: number = 0,
  take: number = 50,
  orderBy: OrderByField = 'Id',
  direction: OrderDirection = 'asc'
) {
  const fullData = Array.from({ length: count }, (_, i) => ({
    Id: i + 1,
    Name: `Name ${i + 1}`,
    Address: `Fake Street ${i + 1}`,
    Phone: `555-010${i + 1}`,
  }));

  fullData.sort((a, b) => {
    const aVal = a[orderBy];
    const bVal = b[orderBy];

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return direction === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }

    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return direction === 'asc' ? aVal - bVal : bVal - aVal;
    }

    return 0;
  });

  const sliced = fullData.slice(skip, skip + take);
  return sliced;
}

class CustomAdaptor {
  constructor() {}
  async handleGetData(option: FetchOption) {
    const query = JSON.parse(option.data);
    console.log(option);
    let take = query.take;
    const skip = query.skip;
    const sort = query.sorted[0];
    const direction = sort?.direction === 'ascending' ? 'asc' : 'desc';
    console.log(direction);
    const request: object = {};
    const { onSuccess, onFailure } = option;
    return new Promise((resolve) => {
      setTimeout(() => {
        const sliced = generateData(500, skip, take, sort?.name, direction);
        console.log('sliced', sliced);
        const isLast = skip + take >= 500;
        console.log(isLast);
        onSuccess!(
          {
            result: sliced,
            count: 500,
          },
          request
        );
      }, 0);
    });
  }
}

Grid.Inject(VirtualScroll, Edit, Toolbar, Sort, Filter, Reorder, Group);
let virtualData: Object[] = [];

const adaptor = new CustomAdaptor();

const dataManager = new DataManager({
  url: ' ',
  adaptor: new CustomDataAdaptor({
    getData: adaptor.handleGetData.bind(adaptor),
  }),
});

function clickRefresh() {
  grid.refresh();
}

let grid: Grid = new Grid({
  allowFiltering: true,
  allowGrouping: true,
  allowMultiSorting: true,
  allowPaging: false,
  allowReordering: true,
  allowResizing: true,
  allowSelection: true,
  allowSorting: true,
  autoFit: true,
  dataSource: dataManager,
  enableVirtualization: true,
  height: 600,
  columnQueryMode: 'ExcludeHidden',
  editSettings: {
    allowAdding: true,
    allowEditing: true,
    allowDeleting: true,
    allowEditOnDblClick: true,
    showDeleteConfirmDialog: true,
    mode: 'Dialog',
  },
  filterSettings: {
    columns: [],
    enableInfiniteScrolling: true,
    ignoreAccent: true,
    type: 'Excel',
  },
  selectionSettings: {
    checkboxMode: 'ResetOnRowClick',
    mode: 'Row',
    type: 'Single',
  },
  sortSettings: { columns: [{ field: 'Id', direction: 'Ascending' }] },
  toolbar: ['Add', 'Edit', 'Delete', 'Update', 'Cancel', 'Refresh'],
  columns: [
    { field: 'Id', headerText: 'Id', width: 120, isPrimaryKey: true },
    { field: 'Name', headerText: 'Name', width: 140 },
    { field: 'Address', headerText: 'Address', width: 140 },
    { field: 'Phone', headerText: 'Phone', width: 140 },
  ],
  groupSettings: { showDropArea: false, columns: [] },
  textWrapSettings: { wrapMode: 'Content' },
  searchSettings: {
    fields: Array(0),
    ignoreAccent: true,
    ignoreCase: true,
    operator: 'contains',
  },
  rowSelected: (args) => {
    console.log('rowIndex', args.rowIndex);
  },
  loadingIndicator: { indicatorType: 'Spinner' },
  toolbarClick: (args) => {
    if (args.item.properties.text === 'Refresh') {
      clickRefresh();
    }
  },
});
grid.appendTo('#Grid');
