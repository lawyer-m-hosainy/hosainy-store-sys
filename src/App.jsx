import { useState, useEffect, useRef, useMemo } from "react";
import {
  LayoutDashboard, ShoppingCart, Package, Users, Truck, Wallet, Receipt, BarChart3,
  Settings as SettingsIcon, Plus, Trash2, Pencil, X, Search, Printer, Lock,
  AlertTriangle, TrendingUp, CheckCircle2, ArrowDownRight, ArrowUpRight, ChevronLeft, QrCode, ScanLine,
  RotateCcw, UserCog, FileSpreadsheet, Crown
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from "recharts";
import * as XLSX from "xlsx";

/* =====================================================================
   Vendored QR code encoder (no external import available in this runtime)
   Source: qrcode-generator by Kazuhiko Arase - MIT License
   https://github.com/kazuhikoarase/qrcode-generator
   Included verbatim (minus the unused CommonJS/AMD export shim) so
   products can get a real, correctly-encoded QR with no network call.
===================================================================== */
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']; // use UTF-8 so Arabic product names encode correctly

/* ===================== end vendored QR code encoder ===================== */

/* ===================== constants & helpers ===================== */

const CATEGORY_LABELS = {
  stationery: "قرطاسية وأدوات مكتبية",
  mobile: "إكسسوارات موبايل",
  computer: "إكسسوارات كمبيوتر",
  printing: "طباعة وتصوير",
};
const CATEGORY_ORDER = ["stationery", "mobile", "computer", "printing"];
const CATEGORY_COLORS = { stationery: "#0E7C86", mobile: "#B8862E", computer: "#5B6472", printing: "#B23A48" };
const UNIT_OPTIONS = ["قطعة", "علبة", "رزمة", "كرتونة", "صفحة", "متر", "عبوة"];
const EXPENSE_CATEGORIES = ["إيجار", "كهرباء وفواتير", "صيانة", "مرتبات", "مواصلات", "خامات ومستلزمات", "أخرى"];
const AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const AR_WEEKDAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const AR_WEEKDAYS_SHORT = ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];

const PAYMENT_METHODS = [
  { value: "cash", label: "نقدي" },
  { value: "vodafone_cash", label: "فودافون كاش" },
  { value: "instapay", label: "إنستاباي" },
  { value: "other", label: "أخرى" },
];
const PAYMENT_METHOD_LABELS = Object.fromEntries(PAYMENT_METHODS.map((m) => [m.value, m.label]));

const NAV_ITEMS = [
  { key: "dashboard", label: "الرئيسية", icon: LayoutDashboard },
  { key: "pos", label: "فاتورة بيع", icon: ShoppingCart },
  { key: "inventory", label: "المخزون", icon: Package },
  { key: "customers", label: "العملاء", icon: Users },
  { key: "suppliers", label: "الموردين", icon: Truck },
  { key: "treasury", label: "الخزينة", icon: Wallet },
  { key: "expenses", label: "المصروفات", icon: Receipt },
  { key: "reports", label: "التقارير", icon: BarChart3 },
  { key: "settings", label: "الإعدادات", icon: SettingsIcon },
];

const seedId = (n) => `seed-${n}`;
const DEFAULT_SETTINGS = { shopName: "مكتبتي", pin: "", ownerPin: "", cashierPin: "", nextInvoiceNo: 1, nextPurchaseNo: 1 };
const DEFAULT_PRODUCTS = [
  { id: seedId(1), name: "طباعة أبيض وأسود (الصفحة)", category: "printing", type: "service", price: 1, costPrice: 0, qty: 0, unit: "صفحة", minStock: 0, barcode: "" },
  { id: seedId(2), name: "طباعة ألوان (الصفحة)", category: "printing", type: "service", price: 2, costPrice: 0, qty: 0, unit: "صفحة", minStock: 0, barcode: "" },
  { id: seedId(3), name: "تصوير مستندات (الصفحة)", category: "printing", type: "service", price: 0.5, costPrice: 0, qty: 0, unit: "صفحة", minStock: 0, barcode: "" },
  { id: seedId(4), name: "دفتر 100 ورقة", category: "stationery", type: "product", price: 15, costPrice: 10, qty: 50, unit: "قطعة", minStock: 10, barcode: "" },
  { id: seedId(5), name: "قلم جاف أزرق", category: "stationery", type: "product", price: 5, costPrice: 3, qty: 100, unit: "قطعة", minStock: 20, barcode: "" },
  { id: seedId(6), name: "سلك شحن تايب سي", category: "mobile", type: "product", price: 35, costPrice: 20, qty: 30, unit: "قطعة", minStock: 5, barcode: "" },
  { id: seedId(7), name: "ماوس لاسلكي", category: "computer", type: "product", price: 120, costPrice: 80, qty: 15, unit: "قطعة", minStock: 3, barcode: "" },
];

function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function todayISO() { return new Date().toISOString().slice(0, 10); }
function fmtMoney(n) {
  const num = Number(n) || 0;
  return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ج.م";
}
function fmtDate(iso) {
  const d = new Date(iso);
  const day = d.getDate();
  const month = AR_MONTHS[d.getMonth()];
  const year = d.getFullYear();
  let h = d.getHours();
  const m = d.getMinutes();
  const ampm = h >= 12 ? "م" : "ص";
  h = h % 12; if (h === 0) h = 12;
  const mm = m < 10 ? "0" + m : m;
  return `${day} ${month} ${year} - ${h}:${mm} ${ampm}`;
}
function fmtLongDate(d) {
  return `${AR_WEEKDAYS[d.getDay()]} ${d.getDate()} ${AR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

async function loadKey(key, fallback) {
  try {
    const res = await window.storage.get(key, true);
    return res && res.value !== undefined ? JSON.parse(res.value) : fallback;
  } catch (e) {
    return fallback;
  }
}
async function saveKey(key, value) {
  try {
    const res = await window.storage.set(key, JSON.stringify(value), true);
    return !!res;
  } catch (e) {
    console.error("storage save error", key, e);
    return false;
  }
}

/* ===================== QR code rendering ===================== */

const QR_PREFIX = "MKPROD:";

function generateQRMatrix(text, errorLevel) {
  try {
    const qr = qrcode(0, errorLevel || "M");
    qr.addData(String(text));
    qr.make();
    const count = qr.getModuleCount();
    const modules = [];
    for (let r = 0; r < count; r++) {
      const row = [];
      for (let c = 0; c < count; c++) row.push(qr.isDark(r, c));
      modules.push(row);
    }
    return modules;
  } catch (e) {
    console.error("QR generation error", e);
    return null;
  }
}

function QRCodeSVG({ value, size = 110, fg = "#14213D", bg = "#FFFFFF" }) {
  const modules = useMemo(() => generateQRMatrix(value, "M"), [value]);
  if (!modules) return <div className="qr-error">تعذر إنشاء الكود</div>;
  const count = modules.length;
  const cell = size / count;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" role="img" aria-label="QR code">
      <rect width={size} height={size} fill={bg} />
      {modules.map((row, r) => row.map((dark, c) => (dark ? (
        <rect key={`${r}-${c}`} x={c * cell} y={r * cell} width={cell} height={cell} fill={fg} />
      ) : null)))}
    </svg>
  );
}

/* ===================== small reusable UI ===================== */

function Field({ label, children, full }) {
  return (
    <label className={`field${full ? " field-full" : ""}`}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal-box${wide ? " modal-wide" : ""}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Confirm({ message, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="confirm-box" onClick={(e) => e.stopPropagation()}>
        <AlertTriangle size={28} className="confirm-icon" />
        <p>{message}</p>
        <div className="confirm-actions">
          <button className="btn-danger" onClick={onConfirm}>تأكيد الحذف</button>
          <button className="btn-ghost" onClick={onCancel}>إلغاء</button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ text }) {
  return <div className="empty-state">{text}</div>;
}

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <div className={`stat-card tone-${tone || "default"}`}>
      <div className="stat-icon"><Icon size={20} /></div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

/* ===================== shell: pin gate, sidebar, topbar, styles ===================== */

function checkPin(settings, val) {
  if (settings.ownerPin && val === settings.ownerPin) return "owner";
  if (settings.cashierPin && val === settings.cashierPin) return "cashier";
  return null;
}

function PinGate({ settings, onUnlock }) {
  const [val, setVal] = useState("");
  const [err, setErr] = useState("");
  function submit(e) {
    e.preventDefault();
    const role = checkPin(settings, val);
    if (role) { onUnlock(role); }
    else { setErr("الكود غير صحيح"); setVal(""); }
  }
  return (
    <div className="pin-gate">
      <div className="pin-card">
        <div className="pin-lock-icon"><Lock size={26} /></div>
        <h2>{settings.shopName}</h2>
        <p>ادخل كود الدخول للمتابعة</p>
        <form onSubmit={submit}>
          <input autoFocus type="password" inputMode="numeric" value={val}
            onChange={(e) => { setVal(e.target.value); setErr(""); }}
            className="pin-input" placeholder="••••" />
          {err && <div className="pin-error">{err}</div>}
          <button type="submit" className="btn-primary pin-submit">دخول</button>
        </form>
      </div>
    </div>
  );
}

function Sidebar({ tab, setTab, shopName, role, canLock, onLock }) {
  const items = role === "cashier" ? NAV_ITEMS.filter((i) => i.key === "pos" || i.key === "inventory") : NAV_ITEMS;
  return (
    <nav className="sidebar">
      <div className="brand">
        <div className="brand-mark">{(shopName || "م").trim().charAt(0)}</div>
        <div className="brand-name">{shopName}</div>
      </div>
      <div className="nav-list">
        {items.map((item) => (
          <button key={item.key} className={`nav-item${tab === item.key ? " active" : ""}`} onClick={() => setTab(item.key)}>
            <item.icon size={18} />
            <span>{item.label}</span>
          </button>
        ))}
      </div>
      <div className="sidebar-footer">
        <div className={`role-badge role-${role}`}>{role === "owner" ? <Crown size={13} /> : <UserCog size={13} />} {role === "owner" ? "المالك" : "كاشير"}</div>
        {canLock && <button className="nav-item lock-item" onClick={onLock}><Lock size={16} /><span>قفل الشاشة</span></button>}
      </div>
    </nav>
  );
}

function TopBar({ cashBalance, lowStockCount }) {
  const dateLabel = fmtLongDate(new Date());
  return (
    <header className="topbar">
      <div className="topbar-date">{dateLabel}</div>
      <div className="topbar-chips">
        {lowStockCount > 0 && <div className="chip chip-warn"><AlertTriangle size={13} /> {lowStockCount} صنف منخفض</div>}
        <div className="chip chip-cash"><Wallet size={13} /> {fmtMoney(cashBalance)}</div>
      </div>
    </header>
  );
}

function GlobalStyles() {
  return (
    <style>{`
      .mk-app, .mk-app * { box-sizing: border-box; }
      .mk-app {
        --bg:#EEF1F5; --surface:#FFFFFF; --surface-alt:#F6F8FA; --border:#DDE3EA;
        --ink:#14213D; --ink-soft:#4B5768; --muted:#8892A0;
        --accent:#0E7C86; --accent-dark:#0B646D; --accent-soft:#DCEEEF;
        --gold:#B8862E; --gold-soft:#F3E7D0;
        --danger:#B23A48; --danger-soft:#F6E1E3;
        --success:#1E8E5A; --success-soft:#DFF1E6;
        --paper:#FFFDF8;
        --radius:10px;
        --font-display:'Cairo',sans-serif; --font-body:'Tajawal',sans-serif; --font-mono:'JetBrains Mono',monospace;
        direction:rtl; font-family:var(--font-body); color:var(--ink); background:var(--bg);
        min-height:600px; display:flex; width:100%; position:relative;
        background-image: linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px);
        background-size: 28px 28px; background-position:-1px -1px;
      }
      .mk-app.boot { align-items:center; justify-content:center; min-height:400px; background-image:none; }
      .boot-spin { width:36px; height:36px; border-radius:50%; border:3px solid var(--border); border-top-color:var(--accent); animation:mkspin 0.8s linear infinite; }
      @keyframes mkspin { to { transform:rotate(360deg);} }

      .sidebar { width:216px; flex-shrink:0; background:var(--ink); color:#fff; display:flex; flex-direction:column; padding:18px 14px; gap:6px; }
      .brand { display:flex; align-items:center; gap:10px; padding:6px 6px 18px; border-bottom:1px solid rgba(255,255,255,0.12); margin-bottom:10px; }
      .brand-mark { width:34px; height:34px; border-radius:9px; background:var(--accent); display:flex; align-items:center; justify-content:center; font-family:var(--font-display); font-weight:800; flex-shrink:0; }
      .brand-name { font-family:var(--font-display); font-weight:700; font-size:15px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .nav-list { display:flex; flex-direction:column; gap:2px; }
      .nav-item { display:flex; align-items:center; gap:10px; padding:10px 12px; border-radius:8px; background:transparent; border:none; color:rgba(255,255,255,0.72); font-family:var(--font-body); font-size:14px; cursor:pointer; text-align:right; transition:background .15s, color .15s; }
      .nav-item:hover { background:rgba(255,255,255,0.08); color:#fff; }
      .nav-item.active { background:var(--accent); color:#fff; }
      .sidebar-footer { margin-top:auto; padding-top:12px; border-top:1px solid rgba(255,255,255,0.12); display:flex; flex-direction:column; gap:8px; }
      .role-badge { display:inline-flex; align-items:center; gap:6px; padding:6px 10px; border-radius:999px; font-size:11.5px; font-weight:700; width:fit-content; background:rgba(255,255,255,0.1); color:rgba(255,255,255,0.85); }
      .role-badge.role-owner { background:var(--gold-soft); color:#7A5A16; }
      .lock-item { color:rgba(255,255,255,0.6); }
      .lock-item:hover { color:#fff; }

      .main-col { flex:1; display:flex; flex-direction:column; min-width:0; }
      .topbar { display:flex; align-items:center; justify-content:space-between; padding:14px 24px; background:var(--surface); border-bottom:1px solid var(--border); }
      .topbar-date { font-size:13px; color:var(--muted); }
      .topbar-chips { display:flex; gap:8px; }
      .chip { display:inline-flex; align-items:center; gap:6px; padding:6px 10px; border-radius:999px; font-size:12px; font-weight:700; background:var(--surface-alt); color:var(--ink-soft); }
      .chip-warn { background:var(--gold-soft); color:#7A5A16; }
      .chip-cash { background:var(--accent-soft); color:var(--accent-dark); font-family:var(--font-mono); }

      .main-content { flex:1; overflow-y:auto; padding:22px 26px 60px; }
      .view-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:16px; flex-wrap:wrap; gap:10px; }
      .view-head h1 { font-family:var(--font-display); font-size:22px; font-weight:800; margin:0; }
      .view-head-actions { display:flex; gap:8px; flex-wrap:wrap; }
      .view h2 { font-family:var(--font-display); font-size:16px; font-weight:700; margin:24px 0 10px; }

      .btn-primary, .btn-secondary, .btn-ghost, .btn-danger { display:inline-flex; align-items:center; gap:6px; font-family:var(--font-body); font-weight:700; font-size:13px; padding:9px 14px; border-radius:8px; border:1px solid transparent; cursor:pointer; transition:filter .15s, background .15s; white-space:nowrap; }
      .btn-primary { background:var(--accent); color:#fff; }
      .btn-primary:hover { background:var(--accent-dark); }
      .btn-primary:disabled { opacity:0.5; cursor:not-allowed; }
      .btn-secondary { background:var(--surface); border-color:var(--border); color:var(--ink); }
      .btn-secondary:hover { border-color:var(--accent); color:var(--accent-dark); }
      .btn-ghost { background:transparent; color:var(--ink-soft); }
      .btn-ghost:hover { background:var(--surface-alt); }
      .btn-danger { background:var(--danger); color:#fff; }
      .btn-danger:hover { filter:brightness(0.92); }
      .btn-block { width:100%; justify-content:center; margin-top:6px; }
      .link-btn { display:inline-flex; align-items:center; gap:4px; background:none; border:none; color:var(--accent-dark); font-weight:700; font-size:13px; cursor:pointer; padding:4px 0; }
      .icon-btn { display:inline-flex; align-items:center; justify-content:center; width:30px; height:30px; border-radius:7px; background:transparent; border:1px solid transparent; color:var(--ink-soft); cursor:pointer; }
      .icon-btn:hover { background:var(--surface-alt); border-color:var(--border); }
      .icon-danger:hover { color:var(--danger); border-color:var(--danger-soft); background:var(--danger-soft); }

      .toolbar { display:flex; gap:10px; margin-bottom:14px; flex-wrap:wrap; }
      .search-box { display:flex; align-items:center; gap:8px; background:var(--surface); border:1px solid var(--border); border-radius:8px; padding:8px 12px; flex:1; min-width:200px; color:var(--muted); }
      .search-box input { border:none; outline:none; background:transparent; flex:1; font-family:var(--font-body); font-size:13px; color:var(--ink); }
      .search-box-lg { padding:12px 14px; }
      .toolbar select { border:1px solid var(--border); background:var(--surface); border-radius:8px; padding:8px 12px; font-family:var(--font-body); font-size:13px; color:var(--ink); }

      .table-wrap { background:var(--surface); border:1px solid var(--border); border-radius:var(--radius); overflow:hidden; overflow-x:auto; }
      table { width:100%; border-collapse:collapse; font-size:13px; }
      thead tr { background:var(--surface-alt); }
      th { text-align:right; padding:10px 14px; font-weight:700; color:var(--ink-soft); font-size:12px; border-bottom:1px solid var(--border); white-space:nowrap; }
      td { padding:10px 14px; border-bottom:1px solid var(--border); color:var(--ink); vertical-align:middle; }
      tbody tr:last-child td { border-bottom:none; }
      tbody tr:hover { background:var(--surface-alt); }
      tr.row-low { background:var(--danger-soft); }
      .cell-strong { font-weight:700; }
      .cell-sub { font-size:11px; color:var(--muted); margin-top:2px; }
      .link { cursor:pointer; }
      .link:hover { color:var(--accent-dark); text-decoration:underline; }
      .row-actions { display:flex; gap:4px; }
      .num { font-family:var(--font-mono); font-variant-numeric:tabular-nums; direction:ltr; text-align:right; display:inline-block; }
      .text-danger { color:var(--danger); font-weight:700; }
      .text-success { color:var(--success); font-weight:700; }
      .dot-warn { display:inline-block; width:7px; height:7px; border-radius:50%; background:var(--gold); margin-right:6px; }
      .qr-thumb { border:1px solid var(--border); background:#fff; border-radius:6px; padding:3px; cursor:pointer; display:flex; }
      .qr-thumb:hover { border-color:var(--accent); }

      .empty-state { padding:36px 20px; text-align:center; color:var(--muted); font-size:13px; }

      .stat-strip, .dash-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:12px; margin-bottom:18px; }
      .stat-card { background:var(--surface); border:1px solid var(--border); border-radius:var(--radius); padding:14px 16px; display:flex; align-items:center; gap:12px; }
      .stat-icon { width:38px; height:38px; border-radius:9px; background:var(--accent-soft); color:var(--accent-dark); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
      .tone-danger .stat-icon { background:var(--danger-soft); color:var(--danger); }
      .tone-gold .stat-icon { background:var(--gold-soft); color:var(--gold); }
      .tone-success .stat-icon { background:var(--success-soft); color:var(--success); }
      .tone-warn .stat-icon { background:var(--gold-soft); color:#7A5A16; }
      .stat-value { font-family:var(--font-mono); font-weight:700; font-size:17px; }
      .stat-label { font-size:12px; color:var(--muted); margin-top:2px; }

      .panel { background:var(--surface); border:1px solid var(--border); border-radius:var(--radius); padding:16px 18px; margin-bottom:16px; }
      .panel-danger { border-color:var(--danger-soft); }
      .panel-head { display:flex; align-items:center; justify-content:space-between; font-family:var(--font-display); font-weight:700; font-size:14px; margin-bottom:12px; }
      .panel-note { font-size:12.5px; color:var(--ink-soft); line-height:1.9; margin:0 0 12px; }
      .chip-list { display:flex; gap:8px; flex-wrap:wrap; }
      .backup-actions { display:flex; gap:10px; flex-wrap:wrap; }

      .badge { display:inline-flex; align-items:center; gap:4px; padding:3px 9px; border-radius:999px; font-size:11px; font-weight:700; }
      .badge-in { background:var(--success-soft); color:var(--success); }
      .badge-out { background:var(--danger-soft); color:var(--danger); }

      .modal-overlay { position:fixed; inset:0; background:rgba(20,33,61,0.45); display:flex; align-items:center; justify-content:center; z-index:1000; padding:16px; }
      .modal-box { background:var(--surface); border-radius:14px; width:100%; max-width:440px; max-height:88vh; overflow-y:auto; padding:20px 22px 22px; }
      .modal-wide { max-width:680px; }
      .modal-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:16px; }
      .modal-head h3 { font-family:var(--font-display); font-size:17px; margin:0; }
      .form-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px 14px; }
      .field { display:flex; flex-direction:column; gap:5px; font-size:12.5px; color:var(--ink-soft); }
      .field-full { grid-column:1 / -1; }
      .field-label { }
      .field input, .field select { border:1px solid var(--border); border-radius:8px; padding:9px 11px; font-family:var(--font-body); font-size:13.5px; color:var(--ink); background:var(--surface); width:100%; }
      .field input:focus, .field select:focus, .search-box input:focus { outline:2px solid var(--accent); outline-offset:1px; }
      .form-actions { grid-column:1 / -1; display:flex; gap:10px; margin-top:6px; align-items:center; }
      .save-ok { display:inline-flex; align-items:center; gap:5px; color:var(--success); font-size:12.5px; font-weight:700; }
      .qr-hint { font-size:11.5px; color:var(--muted); line-height:1.7; margin:-4px 0 0; }

      .confirm-box { background:var(--surface); border-radius:14px; padding:26px 24px; max-width:340px; text-align:center; }
      .confirm-icon { color:var(--danger); margin-bottom:10px; }
      .confirm-box p { font-size:13.5px; color:var(--ink-soft); margin-bottom:18px; line-height:1.8; }
      .confirm-actions { display:flex; gap:10px; justify-content:center; }

      .pin-gate { flex:1; display:flex; align-items:center; justify-content:center; min-height:520px; }
      .pin-card { background:var(--surface); border:1px solid var(--border); border-radius:16px; padding:34px 30px; text-align:center; width:280px; }
      .pin-lock-icon { width:48px; height:48px; border-radius:50%; background:var(--accent-soft); color:var(--accent-dark); display:flex; align-items:center; justify-content:center; margin:0 auto 14px; }
      .pin-card h2 { font-family:var(--font-display); font-size:17px; margin:0 0 4px; }
      .pin-card p { font-size:12.5px; color:var(--muted); margin:0 0 16px; }
      .pin-input { width:100%; text-align:center; letter-spacing:8px; font-size:20px; padding:10px; border:1px solid var(--border); border-radius:9px; margin-bottom:10px; font-family:var(--font-mono); }
      .pin-error { color:var(--danger); font-size:12px; margin-bottom:10px; }
      .pin-submit { width:100%; justify-content:center; }

      .pos-grid { display:grid; grid-template-columns:1.3fr 1fr; gap:16px; align-items:start; }
      .pos-left, .pos-right { min-width:0; }
      .pos-results { background:var(--surface); border:1px solid var(--border); border-radius:8px; margin-top:6px; overflow:hidden; }
      .pos-result { width:100%; display:flex; justify-content:space-between; padding:9px 12px; border:none; background:transparent; font-family:var(--font-body); font-size:13px; cursor:pointer; text-align:right; border-bottom:1px solid var(--border); }
      .pos-result:last-child { border-bottom:none; }
      .pos-result:hover { background:var(--surface-alt); }
      .pos-result:disabled { opacity:0.45; cursor:not-allowed; }
      .quick-cats { margin-top:18px; display:flex; flex-direction:column; gap:14px; }
      .quick-cat-label { font-size:12px; font-weight:700; color:var(--muted); margin-bottom:6px; }
      .quick-cat-items { display:flex; flex-wrap:wrap; gap:6px; }
      .quick-chip { background:var(--surface); border:1px solid var(--border); border-radius:999px; padding:6px 12px; font-size:12px; cursor:pointer; font-family:var(--font-body); }
      .quick-chip:hover { border-color:var(--accent); color:var(--accent-dark); }
      .quick-chip:disabled { opacity:0.45; cursor:not-allowed; }

      .cart-box { background:var(--surface); border:1px solid var(--border); border-radius:var(--radius); padding:16px; position:sticky; top:0; }
      .cart-head { font-family:var(--font-display); font-weight:700; margin-bottom:10px; }
      .cart-items { display:flex; flex-direction:column; gap:8px; margin-bottom:12px; max-height:240px; overflow-y:auto; }
      .cart-item { display:grid; grid-template-columns:1fr 44px 50px 68px 26px; gap:6px; align-items:center; font-size:12.5px; }
      .cart-disc { color:var(--danger); }
      .cart-item-name { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .cart-qty { width:52px; padding:5px; border:1px solid var(--border); border-radius:6px; text-align:center; font-family:var(--font-mono); }
      .cart-item-total { font-family:var(--font-mono); text-align:left; }
      .cart-summary { border-top:1px dashed var(--border); padding-top:12px; display:flex; flex-direction:column; gap:10px; }
      .summary-row { display:flex; justify-content:space-between; font-size:13px; color:var(--ink-soft); }
      .summary-total { font-size:15px; font-weight:800; color:var(--ink); }
      .summary-due { background:var(--gold-soft); color:#7A5A16; padding:8px 10px; border-radius:8px; font-size:12px; }

      .recent-sales { margin-top:26px; }

      .purchase-items { display:flex; flex-direction:column; gap:8px; }
      .purchase-item-row { display:grid; grid-template-columns:1fr 90px 70px 80px 26px; gap:8px; align-items:center; }
      .return-row { display:grid; grid-template-columns:1fr 70px 90px; gap:10px; align-items:center; padding:8px 0; border-bottom:1px solid var(--border); }
      .return-row:last-child { border-bottom:none; }
      .return-row-name { font-size:12.5px; }
      .return-row input { border:1px solid var(--border); border-radius:6px; padding:6px 8px; font-family:var(--font-mono); text-align:center; }
      .return-row input:disabled { background:var(--surface-alt); color:var(--muted); }
      .purchase-item-row input { border:1px solid var(--border); border-radius:6px; padding:6px 8px; font-family:var(--font-mono); font-size:12.5px; width:100%; }
      .purchase-item-name { font-size:12.5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }

      .ledger-balance { font-family:var(--font-mono); font-weight:800; font-size:18px; margin-bottom:14px; }
      .pay-row { display:flex; gap:8px; margin-bottom:16px; flex-wrap:wrap; }
      .pay-row input { flex:1; min-width:120px; border:1px solid var(--border); border-radius:8px; padding:9px 11px; font-family:var(--font-body); font-size:13px; }
      .pay-row select { border:1px solid var(--border); border-radius:8px; padding:9px 11px; font-family:var(--font-body); font-size:13px; background:var(--surface); }
      .ledger-table th, .ledger-table td { font-size:12.5px; }

      .report-charts { display:grid; grid-template-columns:1.3fr 1fr; gap:14px; margin-bottom:16px; }
      .method-bars { display:flex; flex-direction:column; gap:12px; }
      .method-bar-row { display:grid; grid-template-columns:90px 1fr 90px; gap:10px; align-items:center; font-size:12.5px; }
      .method-bar-label { color:var(--ink-soft); }
      .method-bar-track { height:8px; border-radius:999px; background:var(--surface-alt); overflow:hidden; }
      .method-bar-fill { height:100%; background:var(--accent); border-radius:999px; }
      .method-bar-value { text-align:left; }

      .toast { position:fixed; bottom:22px; left:50%; transform:translateX(-50%); background:var(--ink); color:#fff; padding:11px 20px; border-radius:999px; font-size:13px; font-weight:700; box-shadow:0 8px 24px rgba(0,0,0,0.2); z-index:1200; }

      .receipt-wrap { max-width:340px; width:100%; }
      .receipt-actions { display:flex; justify-content:flex-end; gap:8px; margin-bottom:10px; }
      .receipt-print { background:var(--paper); box-shadow:0 12px 30px rgba(20,33,61,0.25); border-radius:2px; }
      .receipt-torn-top, .receipt-torn-bottom { height:11px; background-image: linear-gradient(135deg, var(--bg) 25%, transparent 25.5%), linear-gradient(-135deg, var(--bg) 25%, transparent 25.5%); background-size:16px 22px; background-position:0 0; }
      .receipt-torn-bottom { transform:rotate(180deg); }
      .receipt-body { padding:20px 20px 6px; font-family:var(--font-mono); font-size:12px; color:var(--ink); }
      .receipt-shop { font-family:var(--font-display); font-weight:800; font-size:16px; text-align:center; margin-bottom:4px; }
      .receipt-meta { text-align:center; color:var(--ink-soft); font-size:11px; }
      .receipt-divider { border-top:1px dashed var(--ink-soft); margin:10px 0; opacity:0.4; }
      .receipt-line { display:flex; justify-content:space-between; padding:3px 0; }
      .receipt-total { font-weight:800; font-size:13.5px; }
      .receipt-due { color:var(--danger); font-weight:800; }
      .receipt-thanks { text-align:center; margin-top:10px; padding-bottom:8px; color:var(--ink-soft); }

      @media print {
        body * { visibility:hidden; }
        #mk-print-area, #mk-print-area * { visibility:visible; }
        #mk-print-area { position:fixed; inset:0; margin:auto; height:fit-content; }
        .no-print { display:none !important; }
      }

      .label-wrap { max-width:560px; width:100%; }
      .label-actions { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:10px; flex-wrap:wrap; }
      .label-actions-buttons { display:flex; gap:8px; }
      .label-copies { display:flex; align-items:center; gap:6px; font-size:12px; color:#fff; background:var(--ink); padding:6px 10px; border-radius:8px; }
      .label-copies input { width:52px; border:1px solid rgba(255,255,255,0.3); border-radius:6px; padding:5px 6px; font-family:var(--font-mono); text-align:center; background:rgba(255,255,255,0.08); color:#fff; }
      .label-sheet { display:flex; flex-wrap:wrap; gap:10px; justify-content:center; }
      .label-card { width:150px; background:var(--paper); border:1.5px dashed var(--ink-soft); border-radius:8px; padding:12px 10px; display:flex; flex-direction:column; align-items:center; gap:8px; }
      .label-name { font-size:11px; font-weight:700; color:var(--ink); max-width:132px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; text-align:center; }
      .label-price { font-family:var(--font-mono); font-weight:800; font-size:13.5px; color:var(--ink); }
      .qr-error { font-size:11px; color:var(--danger); }
      .scan-hint { display:flex; align-items:center; gap:6px; font-size:11.5px; color:var(--muted); margin-top:6px; }
      .scan-flash { animation: mkflash 0.5s ease; }
      @keyframes mkflash { 0%{ background:var(--success-soft);} 100%{ background:transparent;} }

      @media (max-width:900px) {
        .pos-grid { grid-template-columns:1fr; }
        .report-charts { grid-template-columns:1fr; }
        .form-grid { grid-template-columns:1fr; }
      }
      @media (max-width:720px) {
        .mk-app { flex-direction:column; }
        .sidebar { width:100%; flex-direction:row; overflow-x:auto; align-items:center; padding:10px 12px; }
        .brand { display:none; }
        .nav-list { flex-direction:row; }
        .nav-item span { display:none; }
        .nav-item { padding:9px; }
        .main-content { padding:16px; }
      }
    `}</style>
  );
}

/* ===================== forms & modals ===================== */

function ProductForm({ product, onClose, onSave }) {
  const [form, setForm] = useState(product || { id: null, name: "", category: "stationery", type: "product", price: "", costPrice: "", qty: "", unit: "قطعة", minStock: 5, barcode: "" });
  const isService = form.type === "service";
  function submit(e) {
    e.preventDefault();
    if (!form.name || form.price === "") return;
    onSave({
      ...form,
      id: form.id || genId(),
      price: Number(form.price) || 0,
      costPrice: Number(form.costPrice) || 0,
      qty: isService ? 0 : Number(form.qty) || 0,
      minStock: isService ? 0 : Number(form.minStock) || 0,
    });
  }
  return (
    <Modal title={product ? "تعديل صنف" : "صنف جديد"} onClose={onClose}>
      <form className="form-grid" onSubmit={submit}>
        <Field label="اسم الصنف" full><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
        <Field label="النوع">
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="product">منتج (له مخزون)</option>
            <option value="service">خدمة (زي الطباعة)</option>
          </select>
        </Field>
        <Field label="التصنيف">
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORY_ORDER.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
          </select>
        </Field>
        <Field label="سعر البيع"><input type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></Field>
        <Field label="سعر التكلفة"><input type="number" step="0.01" min="0" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} /></Field>
        <Field label="الوحدة">
          <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
            {UNIT_OPTIONS.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </Field>
        {!isService && <Field label="الكمية الحالية"><input type="number" min="0" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} /></Field>}
        {!isService && <Field label="حد التنبيه للمخزون"><input type="number" min="0" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} /></Field>}
        <Field label="باركود (اختياري — لو عند الصنف باركود جاهز من الشركة المصنعة)" full>
          <input value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} placeholder="امسحه بجهاز الباركود أو اكتبه يدويًا" />
        </Field>
        <p className="qr-hint field-full">مفيش داعي تسجل باركود لو الصنف مالوش واحد — البرنامج بيولّد له QR تلقائي فور الحفظ، تقدر تطبعه كملصق على الرف.</p>
        <div className="form-actions"><button type="submit" className="btn-primary">حفظ</button><button type="button" className="btn-ghost" onClick={onClose}>إلغاء</button></div>
      </form>
    </Modal>
  );
}

function PersonForm({ title, person, onClose, onSave }) {
  const [form, setForm] = useState(person || { id: null, name: "", phone: "", address: "" });
  function submit(e) { e.preventDefault(); if (!form.name) return; onSave({ ...form, id: form.id || genId() }); }
  return (
    <Modal title={title} onClose={onClose}>
      <form className="form-grid" onSubmit={submit}>
        <Field label="الاسم" full><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
        <Field label="التليفون"><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
        <Field label="العنوان"><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
        <div className="form-actions"><button type="submit" className="btn-primary">حفظ</button><button type="button" className="btn-ghost" onClick={onClose}>إلغاء</button></div>
      </form>
    </Modal>
  );
}

function ManualItemForm({ onClose, onAdd }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState(1);
  function submit(e) {
    e.preventDefault();
    if (!name || price === "") return;
    onAdd({ productId: null, name, price: Number(price), qty: Number(qty) || 1, unit: "قطعة", cost: 0, maxQty: Infinity });
  }
  return (
    <Modal title="إضافة صنف يدوي" onClose={onClose}>
      <form className="form-grid" onSubmit={submit}>
        <Field label="الوصف" full><input value={name} onChange={(e) => setName(e.target.value)} required /></Field>
        <Field label="السعر"><input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required /></Field>
        <Field label="الكمية"><input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} /></Field>
        <div className="form-actions"><button type="submit" className="btn-primary">إضافة</button><button type="button" className="btn-ghost" onClick={onClose}>إلغاء</button></div>
      </form>
    </Modal>
  );
}

function PurchaseForm({ suppliers, products, onClose, onCreate }) {
  const [supplierId, setSupplierId] = useState("");
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [paid, setPaid] = useState("");
  const results = q.trim() ? products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 6) : [];

  function addItem(p) {
    setItems((prev) => {
      const ex = prev.find((i) => i.productId === p.id);
      if (ex) return prev.map((i) => (i.productId === p.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { productId: p.id, name: p.name, cost: p.costPrice, qty: 1 }];
    });
    setQ("");
  }
  function updateItem(idx, field, val) { setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: Number(val) || 0 } : it))); }
  function removeItem(idx) { setItems((prev) => prev.filter((_, i) => i !== idx)); }
  const total = items.reduce((s, i) => s + i.cost * i.qty, 0);

  function submit(e) {
    e.preventDefault();
    if (items.length === 0) return;
    onCreate({ supplierId: supplierId || null, items, paid: paid === "" ? total : Number(paid) });
  }
  return (
    <Modal title="فاتورة شراء جديدة" onClose={onClose} wide>
      <form className="form-grid" onSubmit={submit}>
        <Field label="المورد" full>
          <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
            <option value="">بدون مورد محدد</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>
        <Field label="إضافة أصناف" full>
          <div className="search-box"><Search size={16} /><input placeholder="ابحث عن صنف" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          {results.length > 0 && (
            <div className="pos-results">
              {results.map((p) => <button type="button" key={p.id} className="pos-result" onClick={() => addItem(p)}><span>{p.name}</span></button>)}
            </div>
          )}
        </Field>
        {items.length > 0 && (
          <div className="field field-full">
            <div className="purchase-items">
              {items.map((it, idx) => (
                <div key={idx} className="purchase-item-row">
                  <span className="purchase-item-name">{it.name}</span>
                  <input type="number" min="0" step="0.01" value={it.cost} onChange={(e) => updateItem(idx, "cost", e.target.value)} placeholder="التكلفة" />
                  <input type="number" min="1" value={it.qty} onChange={(e) => updateItem(idx, "qty", e.target.value)} placeholder="الكمية" />
                  <span className="num">{fmtMoney(it.cost * it.qty)}</span>
                  <button type="button" className="icon-btn icon-danger" onClick={() => removeItem(idx)}><X size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="summary-row summary-total field-full"><span>الإجمالي</span><span className="num">{fmtMoney(total)}</span></div>
        <Field label="المدفوع الآن"><input type="number" min="0" value={paid} onChange={(e) => setPaid(e.target.value)} placeholder={total.toFixed(2)} /></Field>
        <div className="form-actions field-full"><button type="submit" className="btn-primary" disabled={items.length === 0}>حفظ الفاتورة</button><button type="button" className="btn-ghost" onClick={onClose}>إلغاء</button></div>
      </form>
    </Modal>
  );
}

function ManualTreasuryForm({ onClose, onSave }) {
  const [type, setType] = useState("in");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [method, setMethod] = useState("cash");
  function submit(e) { e.preventDefault(); if (!amount || Number(amount) <= 0 || !reason) return; onSave({ type, amount: Number(amount), reason, method }); }
  return (
    <Modal title="حركة خزينة يدوية" onClose={onClose}>
      <form className="form-grid" onSubmit={submit}>
        <Field label="النوع" full>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="in">قبض (إيداع)</option>
            <option value="out">صرف (سحب)</option>
          </select>
        </Field>
        <Field label="المبلغ" full><input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required /></Field>
        <Field label="وسيلة الدفع" full>
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            {PAYMENT_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </Field>
        <Field label="البيان" full><input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="مثال: إيداع رأس مال" required /></Field>
        <div className="form-actions"><button type="submit" className="btn-primary">حفظ</button><button type="button" className="btn-ghost" onClick={onClose}>إلغاء</button></div>
      </form>
    </Modal>
  );
}

function ExpenseForm({ onClose, onSave }) {
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  function submit(e) { e.preventDefault(); if (!amount || Number(amount) <= 0) return; onSave({ category, amount: Number(amount), note }); }
  return (
    <Modal title="مصروف جديد" onClose={onClose}>
      <form className="form-grid" onSubmit={submit}>
        <Field label="البند" full>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>{EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select>
        </Field>
        <Field label="المبلغ" full><input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required /></Field>
        <Field label="ملاحظة" full><input value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <div className="form-actions"><button type="submit" className="btn-primary">حفظ</button><button type="button" className="btn-ghost" onClick={onClose}>إلغاء</button></div>
      </form>
    </Modal>
  );
}

function LedgerModal({ title, balance, rows, onClose, onPay, payLabel }) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [method, setMethod] = useState("cash");
  function submitPay(e) { e.preventDefault(); if (!amount || Number(amount) <= 0) return; onPay(Number(amount), note, method); setAmount(""); setNote(""); }
  return (
    <Modal title={`كشف حساب: ${title}`} onClose={onClose} wide>
      <div className={`ledger-balance ${balance > 0 ? "text-danger" : balance < 0 ? "text-success" : ""}`}>الرصيد الحالي: {fmtMoney(balance)}</div>
      <form className="pay-row" onSubmit={submitPay}>
        <input type="number" min="0" step="0.01" placeholder="المبلغ" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <select value={method} onChange={(e) => setMethod(e.target.value)}>
          {PAYMENT_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
        <input placeholder="ملاحظة (اختياري)" value={note} onChange={(e) => setNote(e.target.value)} />
        <button type="submit" className="btn-primary">{payLabel}</button>
      </form>
      <div className="table-wrap ledger-table">
        <table>
          <thead><tr><th>التاريخ</th><th>البيان</th><th>مستحق</th><th>مدفوع</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan="4"><EmptyState text="لا توجد حركات بعد" /></td></tr>}
            {rows.map((r, i) => (
              <tr key={i}>
                <td>{fmtDate(r.date)}</td>
                <td>{r.label}</td>
                <td className="num">{r.debit ? fmtMoney(r.debit) : "—"}</td>
                <td className="num">{r.credit ? fmtMoney(r.credit) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}

function ReceiptPreview({ sale, customerName, settings, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="receipt-wrap" onClick={(e) => e.stopPropagation()}>
        <div className="receipt-actions no-print">
          <button onClick={() => window.print()} className="btn-primary"><Printer size={16} /> طباعة</button>
          <button onClick={onClose} className="btn-secondary"><X size={16} /></button>
        </div>
        <div className="receipt-print" id="mk-print-area">
          <div className="receipt-torn-top" />
          <div className="receipt-body">
            <div className="receipt-shop">{settings.shopName}</div>
            <div className="receipt-meta">فاتورة رقم {sale.number} — {fmtDate(sale.date)}</div>
            {customerName && <div className="receipt-meta">العميل: {customerName}</div>}
            <div className="receipt-divider" />
            {sale.items.map((it, idx) => (
              <div className="receipt-line" key={idx}>
                <span>{it.name} × {it.qty}</span>
                <span>{fmtMoney(it.price * it.qty)}</span>
              </div>
            ))}
            <div className="receipt-divider" />
            <div className="receipt-line"><span>الإجمالي</span><span>{fmtMoney(sale.subtotal)}</span></div>
            {sale.discount > 0 && <div className="receipt-line"><span>الخصم</span><span>-{fmtMoney(sale.discount)}</span></div>}
            <div className="receipt-line receipt-total"><span>الصافي</span><span>{fmtMoney(sale.total)}</span></div>
            <div className="receipt-line"><span>المدفوع</span><span>{fmtMoney(sale.paid)}</span></div>
            {sale.due > 0 && <div className="receipt-line receipt-due"><span>المتبقي</span><span>{fmtMoney(sale.due)}</span></div>}
            <div className="receipt-divider" />
            <div className="receipt-thanks">شكرًا لتعاملكم معنا</div>
          </div>
          <div className="receipt-torn-bottom" />
        </div>
      </div>
    </div>
  );
}

function LabelPreview({ product, onClose }) {
  const [copies, setCopies] = useState(1);
  const count = Math.max(1, Math.min(60, Number(copies) || 1));
  const list = Array.from({ length: count });
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="label-wrap" onClick={(e) => e.stopPropagation()}>
        <div className="label-actions no-print">
          <div className="label-copies"><span>عدد الملصقات</span><input type="number" min="1" max="60" value={copies} onChange={(e) => setCopies(e.target.value)} /></div>
          <div className="label-actions-buttons">
            <button onClick={() => window.print()} className="btn-primary"><Printer size={16} /> طباعة</button>
            <button onClick={onClose} className="btn-secondary"><X size={16} /></button>
          </div>
        </div>
        <div id="mk-print-area" className="label-sheet">
          {list.map((_, i) => (
            <div className="label-card" key={i}>
              <QRCodeSVG value={`${QR_PREFIX}${product.id}`} size={92} />
              <div className="label-name">{product.name}</div>
              <div className="label-price">{fmtMoney(product.price)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ReturnModal({ sale, customer, priorReturns, onClose, onSubmit }) {
  const alreadyByIndex = {};
  priorReturns.forEach((r) => r.items.forEach((it) => { alreadyByIndex[it.itemIndex] = (alreadyByIndex[it.itemIndex] || 0) + it.qty; }));
  const rows = sale.items.map((it, idx) => ({ ...it, idx, already: alreadyByIndex[idx] || 0, remaining: Math.max(0, it.qty - (alreadyByIndex[idx] || 0)) }));
  const [qtys, setQtys] = useState(rows.map(() => 0));
  const [method, setMethod] = useState(sale.customerId ? "credit" : "cash");
  const anyReturnable = rows.some((r) => r.remaining > 0);

  function setQty(idx, val, max) {
    const v = Math.max(0, Math.min(Number(val) || 0, max));
    setQtys((prev) => prev.map((q, i) => (i === idx ? v : q)));
  }

  const total = rows.reduce((s, r, i) => s + r.price * (Number(qtys[i]) || 0), 0);

  function submit() {
    const items = rows.map((r, i) => ({ itemIndex: r.idx, productId: r.productId, name: r.name, price: r.price, qty: Number(qtys[i]) || 0 })).filter((it) => it.qty > 0);
    if (items.length === 0) return;
    onSubmit({ saleId: sale.id, saleNumber: sale.number, customerId: sale.customerId || null, items, total, refundMethod: method });
  }

  return (
    <Modal title={`إرجاع من فاتورة #${sale.number}`} onClose={onClose} wide>
      {!anyReturnable ? <EmptyState text="تم إرجاع كل أصناف هذه الفاتورة بالفعل" /> : (
        <>
          <div className="purchase-items">
            {rows.map((r, i) => (
              <div key={i} className="return-row">
                <div className="return-row-name">
                  <div className="cell-strong">{r.name}</div>
                  <div className="cell-sub">بيعت {r.qty} — {r.already > 0 ? `اترجع منها ${r.already} — ` : ""}متبقي {r.remaining} قابل للإرجاع</div>
                </div>
                <input type="number" min="0" max={r.remaining} value={qtys[i] || ""} placeholder="0" disabled={r.remaining === 0} onChange={(e) => setQty(i, e.target.value, r.remaining)} />
                <span className="num">{fmtMoney(r.price * (Number(qtys[i]) || 0))}</span>
              </div>
            ))}
          </div>
          <div className="summary-row summary-total" style={{ marginTop: 12 }}><span>إجمالي المرتجع</span><span className="num">{fmtMoney(total)}</span></div>
          <div className="form-grid" style={{ marginTop: 10 }}>
            <Field label="طريقة الاسترجاع" full>
              <select value={method} onChange={(e) => setMethod(e.target.value)}>
                {sale.customerId && <option value="credit">خصم من رصيد العميل (مفيش فلوس هتتصرف)</option>}
                <option value="cash">استرجاع نقدي من الخزينة</option>
              </select>
            </Field>
            <div className="form-actions"><button type="button" className="btn-primary" disabled={total <= 0} onClick={submit}>تأكيد الإرجاع</button><button type="button" className="btn-ghost" onClick={onClose}>إلغاء</button></div>
          </div>
        </>
      )}
    </Modal>
  );
}

/* ===================== views ===================== */

function DashboardView({ products, customers, suppliers, sales, purchases, treasury, cashBalance, setTab }) {
  const today = todayISO();
  const todaySales = sales.filter((s) => s.date.slice(0, 10) === today);
  const todayTotal = todaySales.reduce((s, x) => s + x.total, 0);
  const todayProfit = todaySales.reduce((sum, s) => sum + s.items.reduce((ss, it) => ss + (it.price - (it.cost || 0)) * it.qty, 0), 0);
  const lowStock = products.filter((p) => p.type === "product" && Number(p.qty) <= Number(p.minStock));
  const custDebt = customers.reduce((s, c) => {
    const due = sales.filter((x) => x.customerId === c.id).reduce((a, x) => a + x.due, 0);
    const paid = treasury.filter((t) => t.refType === "customer_payment" && t.refId === c.id).reduce((a, x) => a + x.amount, 0);
    return s + Math.max(0, due - paid);
  }, 0);
  const supDebt = suppliers.reduce((s, c) => {
    const due = purchases.filter((x) => x.supplierId === c.id).reduce((a, x) => a + x.due, 0);
    const paid = treasury.filter((t) => t.refType === "supplier_payment" && t.refId === c.id).reduce((a, x) => a + x.amount, 0);
    return s + Math.max(0, due - paid);
  }, 0);

  return (
    <div className="view">
      <div className="view-head"><h1>نظرة عامة</h1></div>
      <div className="dash-grid">
        <StatCard icon={ShoppingCart} label="مبيعات اليوم" value={fmtMoney(todayTotal)} />
        <StatCard icon={TrendingUp} label="ربح اليوم (تقديري)" value={fmtMoney(todayProfit)} tone="success" />
        <StatCard icon={Wallet} label="رصيد الخزينة" value={fmtMoney(cashBalance)} tone="gold" />
        <StatCard icon={Users} label="مديونيات العملاء" value={fmtMoney(custDebt)} tone="danger" />
        <StatCard icon={Truck} label="مستحق للموردين" value={fmtMoney(supDebt)} tone="danger" />
        <StatCard icon={AlertTriangle} label="أصناف منخفضة المخزون" value={lowStock.length} tone={lowStock.length > 0 ? "warn" : "default"} />
      </div>

      {lowStock.length > 0 && (
        <div className="panel">
          <div className="panel-head">أصناف قربت تخلص <button className="link-btn" onClick={() => setTab("inventory")}>عرض المخزون <ChevronLeft size={14} /></button></div>
          <div className="chip-list">{lowStock.slice(0, 10).map((p) => <span key={p.id} className="chip chip-warn">{p.name} ({p.qty} {p.unit})</span>)}</div>
        </div>
      )}

      <div className="panel">
        <div className="panel-head">آخر الفواتير <button className="link-btn" onClick={() => setTab("pos")}>فاتورة جديدة <ChevronLeft size={14} /></button></div>
        {sales.length === 0 ? <EmptyState text="لسه مفيش فواتير" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>رقم</th><th>التاريخ</th><th>الإجمالي</th><th>المتبقي</th></tr></thead>
              <tbody>{sales.slice(0, 5).map((s) => (<tr key={s.id}><td>#{s.number}</td><td>{fmtDate(s.date)}</td><td className="num">{fmtMoney(s.total)}</td><td className={`num ${s.due > 0 ? "text-danger" : ""}`}>{fmtMoney(s.due)}</td></tr>))}</tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function POSView({ products, customers, settings, sales, returns, onCreateSale, onCreateReturn, showToast, role }) {
  const [cart, setCart] = useState([]);
  const [q, setQ] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [discount, setDiscount] = useState(0);
  const [paid, setPaid] = useState("");
  const [note, setNote] = useState("");
  const [method, setMethod] = useState("cash");
  const [manualOpen, setManualOpen] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [returnFor, setReturnFor] = useState(null);
  const searchRef = useRef(null);
  const canReturn = role !== "cashier";

  const results = q.trim() ? products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) || (p.barcode || "").includes(q)).slice(0, 8) : [];

  function findByCode(raw) {
    if (raw.startsWith(QR_PREFIX)) {
      const pid = raw.slice(QR_PREFIX.length);
      return products.find((p) => p.id === pid) || null;
    }
    return products.find((p) => p.barcode && p.barcode === raw) || null;
  }

  function handleScanKeyDown(e) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const raw = q.trim();
    if (!raw) return;
    let match = findByCode(raw);
    if (!match && results.length === 1) match = results[0];
    if (match) {
      addToCart(match);
    } else if (showToast) {
      showToast("لم يتم العثور على صنف بهذا الكود");
    }
    setQ("");
    if (searchRef.current) searchRef.current.focus();
  }

  function addToCart(p) {
    const maxQty = p.type === "product" ? Number(p.qty) : Infinity;
    if (maxQty <= 0) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === p.id);
      if (existing) {
        if (isFinite(maxQty) && existing.qty >= maxQty) return prev;
        return prev.map((i) => (i.productId === p.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { productId: p.id, name: p.name, price: p.price, cost: p.costPrice, qty: 1, unit: p.unit, maxQty, discount: 0 }];
    });
    setQ("");
    if (searchRef.current) searchRef.current.focus();
  }
  function updateQty(idx, val) {
    setCart((prev) => prev.map((it, i) => {
      if (i !== idx) return it;
      let qv = Math.max(1, Number(val) || 1);
      if (isFinite(it.maxQty)) qv = Math.min(qv, it.maxQty);
      return { ...it, qty: qv };
    }));
  }
  function updateItemDiscount(idx, val) {
    setCart((prev) => prev.map((it, i) => {
      if (i !== idx) return it;
      const cap = it.price * it.qty;
      const d = Math.max(0, Math.min(Number(val) || 0, cap));
      return { ...it, discount: d };
    }));
  }
  function removeItem(idx) { setCart((prev) => prev.filter((_, i) => i !== idx)); }

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const itemDiscounts = cart.reduce((s, i) => s + (Number(i.discount) || 0), 0);
  const total = Math.max(0, subtotal - itemDiscounts - (Number(discount) || 0));
  const paidNum = paid === "" ? total : Number(paid);

  function completeSale() {
    if (cart.length === 0) return;
    const sale = onCreateSale({
      customerId: customerId || null,
      items: cart.map(({ productId, name, price, qty, unit, cost, discount }) => ({ productId, name, price, qty, unit, cost, discount: Number(discount) || 0 })),
      discount: Number(discount) || 0,
      paid: paidNum,
      paymentMethod: method,
      note,
    });
    setReceipt(sale);
    setCart([]); setDiscount(0); setPaid(""); setNote(""); setCustomerId(""); setMethod("cash");
  }

  return (
    <div className="view">
      <div className="view-head"><h1>فاتورة بيع جديدة</h1></div>
      <div className="pos-grid">
        <div className="pos-left">
          <div className="search-box search-box-lg"><Search size={18} /><input ref={searchRef} autoFocus placeholder="ابحث عن صنف بالاسم أو الباركود، أو امسح كود بالسكانر…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={handleScanKeyDown} /></div>
          <div className="scan-hint"><ScanLine size={13} /> جاهز لقارئ الباركود / QR — دوس مسح والصنف هيتضاف للسلة تلقائي</div>
          {results.length > 0 && (
            <div className="pos-results">
              {results.map((p) => {
                const outOfStock = p.type === "product" && Number(p.qty) <= 0;
                return (
                  <button key={p.id} className="pos-result" disabled={outOfStock} onClick={() => addToCart(p)}>
                    <span>{p.name}{outOfStock ? " (نفذ من المخزون)" : ""}</span>
                    <span className="num">{fmtMoney(p.price)}</span>
                  </button>
                );
              })}
            </div>
          )}
          <button className="link-btn" onClick={() => setManualOpen(true)}><Plus size={14} /> إضافة صنف يدوي / خدمة غير مسجلة</button>

          <div className="quick-cats">
            {CATEGORY_ORDER.map((c) => (
              <div key={c} className="quick-cat">
                <div className="quick-cat-label">{CATEGORY_LABELS[c]}</div>
                <div className="quick-cat-items">
                  {products.filter((p) => p.category === c).slice(0, 6).map((p) => {
                    const outOfStock = p.type === "product" && Number(p.qty) <= 0;
                    return <button key={p.id} className="quick-chip" disabled={outOfStock} onClick={() => addToCart(p)}>{p.name}{outOfStock ? " (نفذ)" : ""}</button>;
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pos-right">
          <div className="cart-box">
            <div className="cart-head">سلة الفاتورة</div>
            {cart.length === 0 ? <EmptyState text="لسه مفيش أصناف مضافة" /> : (
              <div className="cart-items">
                {cart.map((it, idx) => (
                  <div className="cart-item" key={idx}>
                    <div className="cart-item-name">{it.name}</div>
                    <input className="cart-qty" type="number" min="1" value={it.qty} onChange={(e) => updateQty(idx, e.target.value)} title="الكمية" />
                    <input className="cart-qty cart-disc" type="number" min="0" value={it.discount || ""} placeholder="خصم" onChange={(e) => updateItemDiscount(idx, e.target.value)} title="خصم على هذا الصنف" />
                    <div className="num cart-item-total">{fmtMoney(it.price * it.qty - (Number(it.discount) || 0))}</div>
                    <button className="icon-btn icon-danger" onClick={() => removeItem(idx)}><X size={14} /></button>
                  </div>
                ))}
              </div>
            )}
            <div className="cart-summary">
              <Field label="العميل">
                <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                  <option value="">عميل نقدي</option>
                  {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <div className="summary-row"><span>الإجمالي</span><span className="num">{fmtMoney(subtotal)}</span></div>
              {itemDiscounts > 0 && <div className="summary-row"><span>خصم الأصناف</span><span className="num">-{fmtMoney(itemDiscounts)}</span></div>}
              <Field label="خصم إضافي على الفاتورة"><input type="number" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} /></Field>
              <div className="summary-row summary-total"><span>الصافي</span><span className="num">{fmtMoney(total)}</span></div>
              <Field label="المبلغ المدفوع"><input type="number" min="0" value={paid} onChange={(e) => setPaid(e.target.value)} placeholder={total.toFixed(2)} /></Field>
              {paidNum > 0 && (
                <Field label="وسيلة الدفع">
                  <select value={method} onChange={(e) => setMethod(e.target.value)}>
                    {PAYMENT_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                  </select>
                </Field>
              )}
              {paidNum < total && <div className="summary-due">هيتسجل آجل بمبلغ {fmtMoney(total - paidNum)}{customerId ? "" : " — من غير عميل محدد!"}</div>}
              <button className="btn-primary btn-block" disabled={cart.length === 0} onClick={completeSale}><CheckCircle2 size={16} /> إتمام البيع</button>
            </div>
          </div>
        </div>
      </div>

      <div className="recent-sales">
        <h2>آخر الفواتير</h2>
        {sales.length === 0 ? <EmptyState text="لسه مفيش فواتير" /> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>رقم</th><th>التاريخ</th><th>العميل</th><th>الإجمالي</th><th>المدفوع</th><th>المتبقي</th><th></th></tr></thead>
            <tbody>
              {sales.slice(0, 10).map((s) => (
                <tr key={s.id}>
                  <td>#{s.number}</td>
                  <td>{fmtDate(s.date)}</td>
                  <td>{customers.find((c) => c.id === s.customerId)?.name || "عميل نقدي"}</td>
                  <td className="num">{fmtMoney(s.total)}</td>
                  <td className="num">{fmtMoney(s.paid)}</td>
                  <td className={`num ${s.due > 0 ? "text-danger" : ""}`}>{fmtMoney(s.due)}</td>
                  <td className="row-actions">
                    <button className="icon-btn" onClick={() => setReceipt(s)} title="طباعة"><Printer size={15} /></button>
                    {canReturn && <button className="icon-btn" onClick={() => setReturnFor(s)} title="إرجاع"><RotateCcw size={15} /></button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </div>

      {manualOpen && <ManualItemForm onClose={() => setManualOpen(false)} onAdd={(item) => { setCart((prev) => [...prev, item]); setManualOpen(false); }} />}
      {receipt && <ReceiptPreview sale={receipt} customerName={customers.find((c) => c.id === receipt.customerId)?.name} settings={settings} onClose={() => setReceipt(null)} />}
      {returnFor && <ReturnModal
        sale={returnFor}
        customer={customers.find((c) => c.id === returnFor.customerId)}
        priorReturns={returns.filter((r) => r.saleId === returnFor.id)}
        onClose={() => setReturnFor(null)}
        onSubmit={(draft) => { onCreateReturn(draft); setReturnFor(null); }}
      />}
    </div>
  );
}

function InventoryView({ products, onSave, onDelete, role }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [labelFor, setLabelFor] = useState(null);
  const readOnly = role === "cashier";

  const filtered = products.filter((p) => (cat === "all" || p.category === cat) && (p.name.toLowerCase().includes(q.toLowerCase()) || (p.barcode || "").includes(q)));

  return (
    <div className="view">
      <div className="view-head">
        <h1>المخزون</h1>
        {!readOnly && <button className="btn-primary" onClick={() => setEditing("new")}><Plus size={16} /> صنف جديد</button>}
      </div>
      <div className="toolbar">
        <div className="search-box"><Search size={16} /><input placeholder="ابحث بالاسم أو الباركود" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">كل الأصناف</option>
          {CATEGORY_ORDER.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
        </select>
      </div>
      {filtered.length === 0 ? <EmptyState text="لا توجد أصناف مطابقة" /> : (
        <div className="table-wrap">
          <table>
            <thead><tr>{!readOnly && <th>QR</th>}<th>الصنف</th><th>النوع</th><th>سعر البيع</th>{!readOnly && <th>سعر التكلفة</th>}<th>الكمية</th><th>الوحدة</th>{!readOnly && <th></th>}</tr></thead>
            <tbody>
              {filtered.map((p) => {
                const low = p.type === "product" && Number(p.qty) <= Number(p.minStock);
                return (
                  <tr key={p.id} className={low ? "row-low" : ""}>
                    {!readOnly && <td><button className="qr-thumb" onClick={() => setLabelFor(p)} title="طباعة ملصق QR"><QRCodeSVG value={`${QR_PREFIX}${p.id}`} size={34} /></button></td>}
                    <td>
                      <div className="cell-strong">{p.name}</div>
                      <div className="cell-sub">{CATEGORY_LABELS[p.category]}</div>
                    </td>
                    <td>{p.type === "service" ? "خدمة" : "منتج"}</td>
                    <td className="num">{fmtMoney(p.price)}</td>
                    {!readOnly && <td className="num">{fmtMoney(p.costPrice)}</td>}
                    <td className="num">{p.type === "service" ? "—" : p.qty}{low && <span title="مخزون منخفض" className="dot-warn" />}</td>
                    <td>{p.unit}</td>
                    {!readOnly && (
                      <td className="row-actions">
                        <button className="icon-btn" onClick={() => setLabelFor(p)} title="طباعة ملصق QR"><QrCode size={15} /></button>
                        <button className="icon-btn" onClick={() => setEditing(p)}><Pencil size={15} /></button>
                        <button className="icon-btn icon-danger" onClick={() => setConfirmId(p.id)}><Trash2 size={15} /></button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {!readOnly && editing && <ProductForm product={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSave={(p) => {
        const isNew = editing === "new";
        onSave(p);
        setEditing(null);
        if (isNew) setLabelFor(p);
      }} />}
      {!readOnly && confirmId && <Confirm message="هل أنت متأكد من حذف هذا الصنف؟" onConfirm={() => { onDelete(confirmId); setConfirmId(null); }} onCancel={() => setConfirmId(null)} />}
      {labelFor && <LabelPreview product={labelFor} onClose={() => setLabelFor(null)} />}
    </div>
  );
}

function CustomersView({ customers, sales, treasury, returns, onSave, onDelete, onPayment }) {
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [ledgerFor, setLedgerFor] = useState(null);

  function balanceOf(id) {
    const due = sales.filter((s) => s.customerId === id).reduce((s, x) => s + x.due, 0);
    const paid = treasury.filter((t) => t.refType === "customer_payment" && t.refId === id).reduce((s, x) => s + x.amount, 0);
    const creditReturns = returns.filter((r) => r.customerId === id && r.refundMethod === "credit").reduce((s, x) => s + x.total, 0);
    return +(due - paid - creditReturns).toFixed(2);
  }

  const filtered = customers.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || (c.phone || "").includes(q));
  const totalDebt = customers.reduce((s, c) => s + Math.max(0, balanceOf(c.id)), 0);

  return (
    <div className="view">
      <div className="view-head">
        <h1>العملاء</h1>
        <button className="btn-primary" onClick={() => setEditing("new")}><Plus size={16} /> عميل جديد</button>
      </div>
      <div className="stat-strip"><StatCard icon={Users} label="عدد العملاء" value={customers.length} /><StatCard icon={Wallet} label="إجمالي المديونيات" value={fmtMoney(totalDebt)} tone="danger" /></div>
      <div className="toolbar"><div className="search-box"><Search size={16} /><input placeholder="ابحث بالاسم أو التليفون" value={q} onChange={(e) => setQ(e.target.value)} /></div></div>
      {filtered.length === 0 ? <EmptyState text="لا يوجد عملاء" /> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>الاسم</th><th>التليفون</th><th>الرصيد المستحق</th><th></th></tr></thead>
            <tbody>
              {filtered.map((c) => {
                const bal = balanceOf(c.id);
                return (
                  <tr key={c.id}>
                    <td className="cell-strong link" onClick={() => setLedgerFor(c)}>{c.name}</td>
                    <td>{c.phone || "—"}</td>
                    <td className={`num ${bal > 0 ? "text-danger" : bal < 0 ? "text-success" : ""}`}>{fmtMoney(bal)}</td>
                    <td className="row-actions">
                      <button className="icon-btn" onClick={() => setLedgerFor(c)}><Receipt size={15} /></button>
                      <button className="icon-btn" onClick={() => setEditing(c)}><Pencil size={15} /></button>
                      <button className="icon-btn icon-danger" onClick={() => setConfirmId(c.id)}><Trash2 size={15} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {editing && <PersonForm title={editing === "new" ? "عميل جديد" : "تعديل بيانات عميل"} person={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSave={(p) => { onSave(p); setEditing(null); }} />}
      {confirmId && <Confirm message="حذف هذا العميل؟ (مش هيمسح فواتيره القديمة)" onConfirm={() => { onDelete(confirmId); setConfirmId(null); }} onCancel={() => setConfirmId(null)} />}
      {ledgerFor && <LedgerModal
        title={ledgerFor.name}
        balance={balanceOf(ledgerFor.id)}
        rows={[
          ...sales.filter((s) => s.customerId === ledgerFor.id).map((s) => ({ date: s.date, label: `فاتورة بيع #${s.number}`, debit: s.total, credit: s.paid })),
          ...treasury.filter((t) => t.refType === "customer_payment" && t.refId === ledgerFor.id).map((t) => ({ date: t.date, label: `تحصيل نقدي${t.method && t.method !== "cash" ? " (" + PAYMENT_METHOD_LABELS[t.method] + ")" : ""}`, debit: 0, credit: t.amount })),
          ...returns.filter((r) => r.customerId === ledgerFor.id && r.refundMethod === "credit").map((r) => ({ date: r.date, label: `مرتجع فاتورة #${r.saleNumber} (خصم من الحساب)`, debit: 0, credit: r.total })),
        ].sort((a, b) => new Date(b.date) - new Date(a.date))}
        onClose={() => setLedgerFor(null)}
        onPay={(amount, note, method) => onPayment(ledgerFor.id, amount, note, method)}
        payLabel="تسجيل تحصيل من العميل"
      />}
    </div>
  );
}

function SuppliersView({ suppliers, purchases, treasury, products, onSave, onDelete, onPayment, onCreatePurchase }) {
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [ledgerFor, setLedgerFor] = useState(null);
  const [purchaseOpen, setPurchaseOpen] = useState(false);

  function balanceOf(id) {
    const due = purchases.filter((p) => p.supplierId === id).reduce((s, x) => s + x.due, 0);
    const paid = treasury.filter((t) => t.refType === "supplier_payment" && t.refId === id).reduce((s, x) => s + x.amount, 0);
    return +(due - paid).toFixed(2);
  }
  const filtered = suppliers.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()) || (s.phone || "").includes(q));
  const totalOwed = suppliers.reduce((s, c) => s + Math.max(0, balanceOf(c.id)), 0);

  return (
    <div className="view">
      <div className="view-head">
        <h1>الموردين</h1>
        <div className="view-head-actions">
          <button className="btn-secondary" onClick={() => setPurchaseOpen(true)}><Plus size={16} /> فاتورة شراء</button>
          <button className="btn-primary" onClick={() => setEditing("new")}><Plus size={16} /> مورد جديد</button>
        </div>
      </div>
      <div className="stat-strip"><StatCard icon={Truck} label="عدد الموردين" value={suppliers.length} /><StatCard icon={Wallet} label="إجمالي المستحق للموردين" value={fmtMoney(totalOwed)} tone="danger" /></div>
      <div className="toolbar"><div className="search-box"><Search size={16} /><input placeholder="ابحث بالاسم أو التليفون" value={q} onChange={(e) => setQ(e.target.value)} /></div></div>
      {filtered.length === 0 ? <EmptyState text="لا يوجد موردين" /> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>الاسم</th><th>التليفون</th><th>المستحق عليك</th><th></th></tr></thead>
            <tbody>
              {filtered.map((s) => {
                const bal = balanceOf(s.id);
                return (
                  <tr key={s.id}>
                    <td className="cell-strong link" onClick={() => setLedgerFor(s)}>{s.name}</td>
                    <td>{s.phone || "—"}</td>
                    <td className={`num ${bal > 0 ? "text-danger" : bal < 0 ? "text-success" : ""}`}>{fmtMoney(bal)}</td>
                    <td className="row-actions">
                      <button className="icon-btn" onClick={() => setLedgerFor(s)}><Receipt size={15} /></button>
                      <button className="icon-btn" onClick={() => setEditing(s)}><Pencil size={15} /></button>
                      <button className="icon-btn icon-danger" onClick={() => setConfirmId(s.id)}><Trash2 size={15} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {editing && <PersonForm title={editing === "new" ? "مورد جديد" : "تعديل بيانات مورد"} person={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSave={(p) => { onSave(p); setEditing(null); }} />}
      {confirmId && <Confirm message="حذف هذا المورد؟" onConfirm={() => { onDelete(confirmId); setConfirmId(null); }} onCancel={() => setConfirmId(null)} />}
      {ledgerFor && <LedgerModal
        title={ledgerFor.name}
        balance={balanceOf(ledgerFor.id)}
        rows={[
          ...purchases.filter((p) => p.supplierId === ledgerFor.id).map((p) => ({ date: p.date, label: `فاتورة شراء #${p.number}`, debit: p.total, credit: p.paid })),
          ...treasury.filter((t) => t.refType === "supplier_payment" && t.refId === ledgerFor.id).map((t) => ({ date: t.date, label: `دفعة للمورد${t.method && t.method !== "cash" ? " (" + PAYMENT_METHOD_LABELS[t.method] + ")" : ""}`, debit: 0, credit: t.amount })),
        ].sort((a, b) => new Date(b.date) - new Date(a.date))}
        onClose={() => setLedgerFor(null)}
        onPay={(amount, note, method) => onPayment(ledgerFor.id, amount, note, method)}
        payLabel="تسجيل دفعة للمورد"
      />}
      {purchaseOpen && <PurchaseForm suppliers={suppliers} products={products} onClose={() => setPurchaseOpen(false)} onCreate={(draft) => { onCreatePurchase(draft); setPurchaseOpen(false); }} />}
    </div>
  );
}

function TreasuryView({ treasury, cashBalance, onManual }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="view">
      <div className="view-head"><h1>الخزينة</h1><button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> حركة يدوية</button></div>
      <div className="stat-strip"><StatCard icon={Wallet} label="الرصيد الحالي بالخزينة" value={fmtMoney(cashBalance)} tone="gold" /></div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>التاريخ</th><th>البيان</th><th>النوع</th><th>وسيلة الدفع</th><th>المبلغ</th></tr></thead>
          <tbody>
            {treasury.length === 0 && <tr><td colSpan="5"><EmptyState text="لا توجد حركات بعد" /></td></tr>}
            {treasury.map((t) => (
              <tr key={t.id}>
                <td>{fmtDate(t.date)}</td>
                <td>{t.reason}</td>
                <td>{t.type === "in" ? <span className="badge badge-in"><ArrowDownRight size={12} /> قبض</span> : <span className="badge badge-out"><ArrowUpRight size={12} /> صرف</span>}</td>
                <td>{PAYMENT_METHOD_LABELS[t.method] || "نقدي"}</td>
                <td className={`num ${t.type === "in" ? "text-success" : "text-danger"}`}>{t.type === "in" ? "+" : "-"}{fmtMoney(t.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {open && <ManualTreasuryForm onClose={() => setOpen(false)} onSave={(entry) => { onManual(entry); setOpen(false); }} />}
    </div>
  );
}

function ExpensesView({ expenses, onAdd }) {
  const [open, setOpen] = useState(false);
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  return (
    <div className="view">
      <div className="view-head"><h1>المصروفات</h1><button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> مصروف جديد</button></div>
      <div className="stat-strip"><StatCard icon={Receipt} label="إجمالي المصروفات المسجلة" value={fmtMoney(total)} tone="danger" /></div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>التاريخ</th><th>البند</th><th>ملاحظة</th><th>المبلغ</th></tr></thead>
          <tbody>
            {expenses.length === 0 && <tr><td colSpan="4"><EmptyState text="لا توجد مصروفات مسجلة" /></td></tr>}
            {expenses.map((ex) => (
              <tr key={ex.id}><td>{fmtDate(ex.date)}</td><td>{ex.category}</td><td>{ex.note || "—"}</td><td className="num text-danger">{fmtMoney(ex.amount)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      {open && <ExpenseForm onClose={() => setOpen(false)} onSave={(e) => { onAdd(e); setOpen(false); }} />}
    </div>
  );
}

function ReportsView({ sales, products, expenses, customers, returns, treasury }) {
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const iso = d.toISOString().slice(0, 10);
    const total = sales.filter((s) => s.date.slice(0, 10) === iso).reduce((a, s) => a + s.total, 0);
    const ret = returns.filter((r) => r.date.slice(0, 10) === iso).reduce((a, r) => a + r.total, 0);
    return { day: AR_WEEKDAYS_SHORT[d.getDay()], total: +(total - ret).toFixed(2) };
  });

  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthSales = sales.filter((s) => s.date.slice(0, 7) === thisMonth);
  const monthReturns = returns.filter((r) => r.date.slice(0, 7) === thisMonth);
  const monthReturnsTotal = monthReturns.reduce((a, r) => a + r.total, 0);
  const catTotals = {};
  monthSales.forEach((s) => s.items.forEach((it) => {
    const prod = products.find((p) => p.id === it.productId);
    const cat = prod ? prod.category : "stationery";
    catTotals[cat] = (catTotals[cat] || 0) + (it.price * it.qty - (it.discount || 0));
  }));
  const catData = Object.entries(catTotals).map(([cat, val]) => ({ name: CATEGORY_LABELS[cat] || cat, value: val, color: CATEGORY_COLORS[cat] || "#999" }));

  const qtyMap = {};
  sales.forEach((s) => s.items.forEach((it) => { if (!it.productId) return; qtyMap[it.productId] = (qtyMap[it.productId] || 0) + it.qty; }));
  returns.forEach((r) => r.items.forEach((it) => { if (!it.productId) return; qtyMap[it.productId] = (qtyMap[it.productId] || 0) - it.qty; }));
  const topProducts = Object.entries(qtyMap).map(([id, qty]) => ({ id, qty, name: products.find((p) => p.id === id)?.name || "صنف محذوف" })).filter((p) => p.qty > 0).sort((a, b) => b.qty - a.qty).slice(0, 5);

  const monthTotal = monthSales.reduce((a, s) => a + s.total, 0);
  const netMonthTotal = +(monthTotal - monthReturnsTotal).toFixed(2);
  const monthExpenses = expenses.filter((e) => e.date.slice(0, 7) === thisMonth).reduce((a, e) => a + e.amount, 0);

  const custTotals = {};
  sales.forEach((s) => { if (!s.customerId) return; custTotals[s.customerId] = (custTotals[s.customerId] || 0) + s.total; });
  const topCustomers = Object.entries(custTotals).map(([id, total]) => ({ id, total, name: customers.find((c) => c.id === id)?.name || "عميل محذوف" })).sort((a, b) => b.total - a.total).slice(0, 5);

  const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const soldLast30 = {};
  sales.filter((s) => new Date(s.date) >= thirtyDaysAgo).forEach((s) => s.items.forEach((it) => { if (!it.productId) return; soldLast30[it.productId] = (soldLast30[it.productId] || 0) + it.qty; }));
  const slowMovers = products.filter((p) => p.type === "product" && Number(p.qty) > 0 && !soldLast30[p.id]).sort((a, b) => Number(b.qty) - Number(a.qty)).slice(0, 8);

  const monthIn = treasury.filter((t) => t.type === "in" && t.date.slice(0, 7) === thisMonth);
  const methodTotals = {};
  monthIn.forEach((t) => { const m = t.method || "cash"; methodTotals[m] = (methodTotals[m] || 0) + t.amount; });
  const methodSum = Object.values(methodTotals).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="view">
      <div className="view-head"><h1>التقارير</h1></div>
      <div className="dash-grid">
        <StatCard icon={ShoppingCart} label="صافي مبيعات الشهر" value={fmtMoney(netMonthTotal)} />
        {monthReturnsTotal > 0 && <StatCard icon={RotateCcw} label="مرتجعات الشهر" value={fmtMoney(monthReturnsTotal)} tone="danger" />}
        <StatCard icon={Receipt} label="مصروفات الشهر" value={fmtMoney(monthExpenses)} tone="danger" />
      </div>
      <div className="report-charts">
        <div className="panel">
          <div className="panel-head">صافي المبيعات في آخر 7 أيام</div>
          <div style={{ width: "100%", height: 220 }}>
            <ResponsiveContainer><BarChart data={last7}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="day" stroke="var(--muted)" fontSize={12} /><YAxis stroke="var(--muted)" fontSize={12} /><Tooltip formatter={(v) => fmtMoney(v)} /><Bar dataKey="total" fill="#0E7C86" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
          </div>
        </div>
        <div className="panel">
          <div className="panel-head">توزيع المبيعات حسب النوع (الشهر الحالي)</div>
          {catData.length === 0 ? <EmptyState text="لا توجد بيانات كافية" /> : (
            <div style={{ width: "100%", height: 220 }}>
              <ResponsiveContainer><PieChart><Pie data={catData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80}>{catData.map((c, i) => <Cell key={i} fill={c.color} />)}</Pie><Tooltip formatter={(v) => fmtMoney(v)} /></PieChart></ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="report-charts">
        <div className="panel">
          <div className="panel-head">الأكثر مبيعًا</div>
          {topProducts.length === 0 ? <EmptyState text="لا توجد بيانات كافية" /> : (
            <div className="table-wrap"><table><thead><tr><th>الصنف</th><th>الكمية المباعة</th></tr></thead><tbody>{topProducts.map((p) => (<tr key={p.id}><td>{p.name}</td><td className="num">{p.qty}</td></tr>))}</tbody></table></div>
          )}
        </div>
        <div className="panel">
          <div className="panel-head">أكتر العملاء شراءً</div>
          {topCustomers.length === 0 ? <EmptyState text="لا توجد بيانات كافية" /> : (
            <div className="table-wrap"><table><thead><tr><th>العميل</th><th>إجمالي المشتريات</th></tr></thead><tbody>{topCustomers.map((c) => (<tr key={c.id}><td>{c.name}</td><td className="num">{fmtMoney(c.total)}</td></tr>))}</tbody></table></div>
          )}
        </div>
      </div>

      <div className="report-charts">
        <div className="panel">
          <div className="panel-head">أصناف راكدة (مالهاش مبيعات آخر 30 يوم)</div>
          {slowMovers.length === 0 ? <EmptyState text="مفيش أصناف راكدة — تمام!" /> : (
            <div className="chip-list">{slowMovers.map((p) => <span key={p.id} className="chip chip-warn">{p.name} ({p.qty} {p.unit})</span>)}</div>
          )}
        </div>
        <div className="panel">
          <div className="panel-head">المقبوضات حسب وسيلة الدفع (الشهر الحالي)</div>
          {Object.keys(methodTotals).length === 0 ? <EmptyState text="لا توجد بيانات كافية" /> : (
            <div className="method-bars">
              {PAYMENT_METHODS.map((m) => methodTotals[m.value] ? (
                <div key={m.value} className="method-bar-row">
                  <span className="method-bar-label">{m.label}</span>
                  <div className="method-bar-track"><div className="method-bar-fill" style={{ width: `${(methodTotals[m.value] / methodSum) * 100}%` }} /></div>
                  <span className="num method-bar-value">{fmtMoney(methodTotals[m.value])}</span>
                </div>
              ) : null)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function sheetOrEmpty(rows, emptyLabel) {
  return rows.length > 0 ? rows : [{ "ملاحظة": emptyLabel }];
}

function SettingsView({ settings, onSaveSettings, allData, onRestore, onResetAll, products, customers, suppliers, sales, returns, purchases, expenses, treasury }) {
  const [shopName, setShopName] = useState(settings.shopName);
  const [ownerPin, setOwnerPin] = useState(settings.ownerPin || "");
  const [cashierPin, setCashierPin] = useState(settings.cashierPin || "");
  const [saved, setSaved] = useState(false);
  const fileRef = useRef(null);
  const [confirmReset, setConfirmReset] = useState(false);

  function save(e) {
    e.preventDefault();
    onSaveSettings({ ...settings, shopName, ownerPin, cashierPin });
    setSaved(true); setTimeout(() => setSaved(false), 2000);
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `نسخة-احتياطية-${todayISO()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  function exportExcel() {
    const wb = XLSX.utils.book_new();

    const salesRows = sales.map((s) => ({
      "رقم": s.number, "التاريخ": fmtDate(s.date),
      "العميل": customers.find((c) => c.id === s.customerId)?.name || "عميل نقدي",
      "الإجمالي": s.subtotal, "الخصم": s.discount, "الصافي": s.total, "المدفوع": s.paid, "المتبقي": s.due,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheetOrEmpty(salesRows, "لا توجد مبيعات بعد")), "المبيعات");

    const returnRows = returns.map((r) => ({
      "فاتورة": r.saleNumber, "التاريخ": fmtDate(r.date), "الإجمالي": r.total,
      "طريقة الاسترجاع": r.refundMethod === "cash" ? "نقدي" : "خصم من الحساب",
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheetOrEmpty(returnRows, "لا توجد مرتجعات")), "المرتجعات");

    const productRows = products.map((p) => ({
      "الصنف": p.name, "التصنيف": CATEGORY_LABELS[p.category] || p.category, "النوع": p.type === "service" ? "خدمة" : "منتج",
      "سعر البيع": p.price, "سعر التكلفة": p.costPrice, "الكمية": p.type === "service" ? "-" : p.qty, "الوحدة": p.unit, "الباركود": p.barcode || "",
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheetOrEmpty(productRows, "لا توجد أصناف")), "المخزون");

    const customerRows = customers.map((c) => {
      const due = sales.filter((s) => s.customerId === c.id).reduce((s, x) => s + x.due, 0);
      const paidAmt = treasury.filter((t) => t.refType === "customer_payment" && t.refId === c.id).reduce((s, x) => s + x.amount, 0);
      const creditReturns = returns.filter((r) => r.customerId === c.id && r.refundMethod === "credit").reduce((s, x) => s + x.total, 0);
      return { "الاسم": c.name, "التليفون": c.phone || "", "الرصيد المستحق": +(due - paidAmt - creditReturns).toFixed(2) };
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheetOrEmpty(customerRows, "لا يوجد عملاء")), "العملاء");

    const supplierRows = suppliers.map((s) => {
      const due = purchases.filter((p) => p.supplierId === s.id).reduce((sum, x) => sum + x.due, 0);
      const paidAmt = treasury.filter((t) => t.refType === "supplier_payment" && t.refId === s.id).reduce((sum, x) => sum + x.amount, 0);
      return { "الاسم": s.name, "التليفون": s.phone || "", "المستحق عليك": +(due - paidAmt).toFixed(2) };
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheetOrEmpty(supplierRows, "لا يوجد موردين")), "الموردين");

    const expenseRows = expenses.map((e) => ({ "التاريخ": fmtDate(e.date), "البند": e.category, "ملاحظة": e.note || "", "المبلغ": e.amount }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheetOrEmpty(expenseRows, "لا توجد مصروفات")), "المصروفات");

    const treasuryRows = treasury.map((t) => ({ "التاريخ": fmtDate(t.date), "البيان": t.reason, "النوع": t.type === "in" ? "قبض" : "صرف", "وسيلة الدفع": PAYMENT_METHOD_LABELS[t.method] || "نقدي", "المبلغ": t.amount }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheetOrEmpty(treasuryRows, "لا توجد حركات")), "الخزينة");

    const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" });
    const blob = new Blob([buf], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `تقرير-${(settings.shopName || "المكتبة").trim()}-${todayISO()}.xlsx`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  function handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try { onRestore(JSON.parse(ev.target.result)); }
      catch (err) { window.alert && window.alert("الملف غير صالح"); }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div className="view">
      <div className="view-head"><h1>الإعدادات</h1></div>
      <div className="panel">
        <div className="panel-head">بيانات المكتبة</div>
        <form className="form-grid" onSubmit={save}>
          <Field label="اسم المكتبة" full><input value={shopName} onChange={(e) => setShopName(e.target.value)} /></Field>
          <Field label="كود المالك (وصول كامل)"><input value={ownerPin} onChange={(e) => setOwnerPin(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="مثال: 1234" /></Field>
          <Field label="كود الكاشير (بيع فقط)"><input value={cashierPin} onChange={(e) => setCashierPin(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="مثال: 5678" /></Field>
          <p className="qr-hint field-full">اتركهم فاضيين لإلغاء القفل خالص. لو حطيت كود مالك بس، هيبقى وصول كامل للكل. كود الكاشير بيديك وصول لفاتورة البيع والمخزون (بدون سعر التكلفة أو تعديل) بس.</p>
          <div className="form-actions"><button type="submit" className="btn-primary">حفظ الإعدادات</button>{saved && <span className="save-ok"><CheckCircle2 size={16} /> تم الحفظ</span>}</div>
        </form>
      </div>

      <div className="panel">
        <div className="panel-head">مشاركة البيانات مع الفروع أو الشركاء</div>
        <p className="panel-note">البيانات محفوظة بشكل مشترك داخل هذا التطبيق (Artifact). أي حد يفتح نفس رابط المشاركة هيشوف نفس البيانات ويقدر يعدّلها، فمن المهم إنك متبعتش الرابط ده غير لحد تثق فيه. أكواد الدخول فوق طبقة حماية بسيطة جوه البرنامج، مش بديل عن التحكم في مين معاه الرابط.</p>
      </div>

      <div className="panel">
        <div className="panel-head">توصيل قارئ الباركود/QR والطابعة ودرج الكاشير</div>
        <p className="panel-note">
          <b>قارئ الباركود أو الـ QR:</b> يشتغل من غير أي إعداد. أغلب القارئات (سلك USB أو بلوتوث) بتتعامل مع الكمبيوتر كأنها "لوحة مفاتيح" — يعني لما تمسح كود، هي بتكتبه في أي خانة متفتحة وتدوس Enter لوحدها. افتح شاشة "فاتورة بيع" ودوس في خانة البحث، وامسح أي كود — سواء باركود حقيقي من المصنع أو QR اتطبع من نفس البرنامج — وهيتضاف للسلة تلقائي.
        </p>
        <p className="panel-note">
          <b>طباعة الفواتير والملصقات:</b> الطباعة بتتم عن طريق نافذة الطباعة العادية بتاعة المتصفح. لو الطابعة (فيش أو ملصقات QR) متركبة على نفس الكمبيوتر بتعريفها (driver)، هتظهر في قائمة الطابعات العادية وتقدر تختارها وتخليها الافتراضية.
        </p>
        <p className="panel-note">
          <b>فتح درج الكاشير تلقائي — بصراحة:</b> البرنامج ده صفحة ويب شغالة جوه متصفح، والمتصفحات بتمنع أي صفحة إنها "تتصل" مباشرة بهاردوير زي درج الكاشير وتفتحه بأمر برمجي، لأسباب أمان. مفيش حل برمجي حقيقي لده من جوه شات زي ده. الحل العملي المعروف في أغلب المحلات: الدرج بيتوصل بكابل بطابعة الفيش، وبيتفتح تلقائي كل ما الطابعة تستقبل أمر طباعة — يعني هيفتح لوحده وقت طباعة أي فاتورة لو مربوط كده. أو ساعات بييجي بمفتاح/زرار يدوي للفتح وقت الحاجة.
        </p>
      </div>

      <div className="panel">
        <div className="panel-head">التصدير والنسخ الاحتياطي</div>
        <div className="backup-actions">
          <button className="btn-primary" onClick={exportExcel}><FileSpreadsheet size={16} /> تصدير Excel (كل البيانات)</button>
          <button className="btn-secondary" onClick={exportBackup}><Printer size={16} /> تنزيل نسخة احتياطية (JSON)</button>
          <button className="btn-secondary" onClick={() => fileRef.current?.click()}>استرجاع نسخة احتياطية</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={handleImport} />
        </div>
        <p className="qr-hint" style={{ marginTop: 8 }}>ملف الـ Excel فيه كل شيت لوحده (المبيعات، المرتجعات، المخزون، العملاء، الموردين، المصروفات، الخزينة) — جاهز تديه لمحاسب أو تحلله بنفسك. النسخة الاحتياطية JSON هي اللي بتستخدمها لاسترجاع البيانات كاملة داخل البرنامج نفسه.</p>
      </div>

      <div className="panel panel-danger">
        <div className="panel-head">منطقة خطر</div>
        <p className="panel-note">حذف كل البيانات نهائيًا (المخزون، الفواتير، العملاء، الموردين، الخزينة). لا يمكن التراجع بعد التأكيد.</p>
        <button className="btn-danger" onClick={() => setConfirmReset(true)}><Trash2 size={16} /> حذف كل البيانات</button>
      </div>
      {confirmReset && <Confirm message="هل أنت متأكد؟ هيتم حذف كل البيانات نهائيًا." onConfirm={() => { onResetAll(); setConfirmReset(false); }} onCancel={() => setConfirmReset(false)} />}
    </div>
  );
}

/* ===================== app ===================== */

export default function App() {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [role, setRole] = useState("owner");
  const [tab, setTab] = useState("dashboard");
  const [toast, setToast] = useState(null);

  const [settings, setSettingsState] = useState(DEFAULT_SETTINGS);
  const [products, setProductsState] = useState([]);
  const [customers, setCustomersState] = useState([]);
  const [suppliers, setSuppliersState] = useState([]);
  const [sales, setSalesState] = useState([]);
  const [purchases, setPurchasesState] = useState([]);
  const [returns, setReturnsState] = useState([]);
  const [treasury, setTreasuryState] = useState([]);
  const [expenses, setExpensesState] = useState([]);

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(null), 2200); }

  useEffect(() => {
    (async () => {
      try {
        const [s, p, c, sup, sl, pu, rt, tr, ex] = await Promise.all([
          loadKey("mk_settings", null),
          loadKey("mk_products", null),
          loadKey("mk_customers", []),
          loadKey("mk_suppliers", []),
          loadKey("mk_sales", []),
          loadKey("mk_purchases", []),
          loadKey("mk_returns", []),
          loadKey("mk_treasury", []),
          loadKey("mk_expenses", []),
        ]);
        let finalSettings = s || DEFAULT_SETTINGS;
        // migrate legacy single-PIN setups to the owner PIN, so existing users keep access
        if (finalSettings.pin && !finalSettings.ownerPin) {
          finalSettings = { ...finalSettings, ownerPin: finalSettings.pin };
          saveKey("mk_settings", finalSettings);
        }
        const finalProducts = p || DEFAULT_PRODUCTS;
        setSettingsState(finalSettings);
        setProductsState(finalProducts);
        setCustomersState(c || []);
        setSuppliersState(sup || []);
        setSalesState(sl || []);
        setPurchasesState(pu || []);
        setReturnsState(rt || []);
        setTreasuryState(tr || []);
        setExpensesState(ex || []);
        if (!s) saveKey("mk_settings", finalSettings);
        if (!p) saveKey("mk_products", finalProducts);
        const hasLock = !!(finalSettings.ownerPin || finalSettings.cashierPin);
        setUnlocked(!hasLock);
        setRole("owner");
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (role === "cashier" && tab !== "pos" && tab !== "inventory") setTab("pos");
  }, [role, tab]);

  const updateSettings = (updater) => setSettingsState((prev) => { const next = typeof updater === "function" ? updater(prev) : updater; saveKey("mk_settings", next); return next; });
  const updateProducts = (updater) => setProductsState((prev) => { const next = typeof updater === "function" ? updater(prev) : updater; saveKey("mk_products", next); return next; });
  const updateCustomers = (updater) => setCustomersState((prev) => { const next = typeof updater === "function" ? updater(prev) : updater; saveKey("mk_customers", next); return next; });
  const updateSuppliers = (updater) => setSuppliersState((prev) => { const next = typeof updater === "function" ? updater(prev) : updater; saveKey("mk_suppliers", next); return next; });
  const updateSales = (updater) => setSalesState((prev) => { const next = typeof updater === "function" ? updater(prev) : updater; saveKey("mk_sales", next); return next; });
  const updatePurchases = (updater) => setPurchasesState((prev) => { const next = typeof updater === "function" ? updater(prev) : updater; saveKey("mk_purchases", next); return next; });
  const updateReturns = (updater) => setReturnsState((prev) => { const next = typeof updater === "function" ? updater(prev) : updater; saveKey("mk_returns", next); return next; });
  const updateTreasury = (updater) => setTreasuryState((prev) => { const next = typeof updater === "function" ? updater(prev) : updater; saveKey("mk_treasury", next); return next; });
  const updateExpenses = (updater) => setExpensesState((prev) => { const next = typeof updater === "function" ? updater(prev) : updater; saveKey("mk_expenses", next); return next; });

  function addTreasury(type, amount, reason, refType, refId, method) {
    if (!amount) return;
    updateTreasury((prev) => [{ id: genId(), date: new Date().toISOString(), type, amount: Number(amount), reason, refType, refId, method: method || "cash" }, ...prev]);
  }

  function saveProduct(p) { updateProducts((prev) => (prev.some((x) => x.id === p.id) ? prev.map((x) => (x.id === p.id ? p : x)) : [p, ...prev])); showToast("تم حفظ الصنف"); }
  function deleteProduct(id) { updateProducts((prev) => prev.filter((x) => x.id !== id)); showToast("تم حذف الصنف"); }

  function saveCustomer(c) { updateCustomers((prev) => (prev.some((x) => x.id === c.id) ? prev.map((x) => (x.id === c.id ? c : x)) : [c, ...prev])); showToast("تم حفظ بيانات العميل"); }
  function deleteCustomer(id) { updateCustomers((prev) => prev.filter((x) => x.id !== id)); showToast("تم حذف العميل"); }
  function payCustomer(customerId, amount, note, method) { addTreasury("in", amount, note || "تحصيل من عميل", "customer_payment", customerId, method); showToast("تم تسجيل التحصيل"); }

  function saveSupplier(s) { updateSuppliers((prev) => (prev.some((x) => x.id === s.id) ? prev.map((x) => (x.id === s.id ? s : x)) : [s, ...prev])); showToast("تم حفظ بيانات المورد"); }
  function deleteSupplier(id) { updateSuppliers((prev) => prev.filter((x) => x.id !== id)); showToast("تم حذف المورد"); }
  function paySupplier(supplierId, amount, note, method) { addTreasury("out", amount, note || "دفعة لمورد", "supplier_payment", supplierId, method); showToast("تم تسجيل الدفعة"); }

  function createSale(draft) {
    const subtotal = draft.items.reduce((s, i) => s + i.price * i.qty, 0);
    const itemDiscounts = draft.items.reduce((s, i) => s + (Number(i.discount) || 0), 0);
    const discount = Number(draft.discount) || 0;
    const total = Math.max(0, +(subtotal - itemDiscounts - discount).toFixed(2));
    const paidAmt = Math.min(Number(draft.paid) || 0, total);
    const due = +(total - paidAmt).toFixed(2);
    const invoice = { id: genId(), number: settings.nextInvoiceNo || 1, date: new Date().toISOString(), customerId: draft.customerId || null, items: draft.items, subtotal, itemDiscounts, discount, total, paid: paidAmt, due, paymentMethod: draft.paymentMethod || "cash", note: draft.note || "" };
    updateSales((prev) => [invoice, ...prev]);
    updateProducts((prev) => prev.map((p) => {
      const item = draft.items.find((i) => i.productId === p.id);
      if (item && p.type === "product") return { ...p, qty: Math.max(0, Number(p.qty) - Number(item.qty)) };
      return p;
    }));
    if (paidAmt > 0) addTreasury("in", paidAmt, `تحصيل فاتورة بيع #${invoice.number}`, "sale", invoice.id, draft.paymentMethod);
    updateSettings((prev) => ({ ...prev, nextInvoiceNo: (prev.nextInvoiceNo || 1) + 1 }));
    showToast("تم إنشاء الفاتورة");
    return invoice;
  }

  function createReturn(draft) {
    const ret = { id: genId(), saleId: draft.saleId, saleNumber: draft.saleNumber, date: new Date().toISOString(), customerId: draft.customerId || null, items: draft.items, total: draft.total, refundMethod: draft.refundMethod };
    updateReturns((prev) => [ret, ...prev]);
    updateProducts((prev) => prev.map((p) => {
      const item = draft.items.find((i) => i.productId === p.id);
      if (item) return { ...p, qty: Number(p.qty) + Number(item.qty) };
      return p;
    }));
    if (draft.refundMethod === "cash") addTreasury("out", draft.total, `مرتجع فاتورة بيع #${draft.saleNumber}`, "sale_return", draft.saleId, "cash");
    showToast("تم تسجيل المرتجع");
    return ret;
  }

  function createPurchase(draft) {
    const total = draft.items.reduce((s, i) => s + i.cost * i.qty, 0);
    const paidAmt = Math.min(Number(draft.paid) || 0, total);
    const due = +(total - paidAmt).toFixed(2);
    const purchase = { id: genId(), number: settings.nextPurchaseNo || 1, date: new Date().toISOString(), supplierId: draft.supplierId || null, items: draft.items, total, paid: paidAmt, due };
    updatePurchases((prev) => [purchase, ...prev]);
    updateProducts((prev) => prev.map((p) => {
      const item = draft.items.find((i) => i.productId === p.id);
      if (item) return { ...p, qty: Number(p.qty) + Number(item.qty), costPrice: item.cost || p.costPrice };
      return p;
    }));
    if (paidAmt > 0) addTreasury("out", paidAmt, `دفع فاتورة شراء #${purchase.number}`, "purchase", purchase.id, "cash");
    updateSettings((prev) => ({ ...prev, nextPurchaseNo: (prev.nextPurchaseNo || 1) + 1 }));
    showToast("تم إنشاء فاتورة الشراء");
    return purchase;
  }

  function addExpense(exp) {
    const entry = { id: genId(), date: new Date().toISOString(), ...exp };
    updateExpenses((prev) => [entry, ...prev]);
    addTreasury("out", exp.amount, `مصروف: ${exp.category}`, "expense", entry.id, "cash");
    showToast("تم تسجيل المصروف");
  }

  function manualTreasury(entry) { addTreasury(entry.type, entry.amount, entry.reason, "manual", null, entry.method); showToast("تم تسجيل الحركة"); }

  function lockApp() { setUnlocked(false); setRole("owner"); setTab("dashboard"); }

  function restoreBackup(data) {
    if (data.mk_settings) updateSettings(data.mk_settings);
    if (data.mk_products) updateProducts(data.mk_products);
    if (data.mk_customers) updateCustomers(data.mk_customers);
    if (data.mk_suppliers) updateSuppliers(data.mk_suppliers);
    if (data.mk_sales) updateSales(data.mk_sales);
    if (data.mk_purchases) updatePurchases(data.mk_purchases);
    if (data.mk_returns) updateReturns(data.mk_returns);
    if (data.mk_treasury) updateTreasury(data.mk_treasury);
    if (data.mk_expenses) updateExpenses(data.mk_expenses);
    showToast("تم استرجاع النسخة الاحتياطية");
  }

  function resetAll() {
    updateProducts(DEFAULT_PRODUCTS);
    updateCustomers([]); updateSuppliers([]); updateSales([]); updatePurchases([]); updateReturns([]); updateTreasury([]); updateExpenses([]);
    updateSettings((prev) => ({ ...DEFAULT_SETTINGS, shopName: prev.shopName }));
    showToast("تم حذف كل البيانات");
  }

  const cashBalance = treasury.reduce((s, t) => s + (t.type === "in" ? t.amount : -t.amount), 0);
  const lowStockCount = products.filter((p) => p.type === "product" && Number(p.qty) <= Number(p.minStock)).length;
  const canLock = !!(settings.ownerPin || settings.cashierPin);

  if (!ready) {
    return (
      <div className="mk-app boot">
        <GlobalStyles />
        <div className="boot-spin" />
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="mk-app">
        <GlobalStyles />
        <PinGate settings={settings} onUnlock={(r) => { setUnlocked(true); setRole(r); }} />
      </div>
    );
  }

  return (
    <div className="mk-app">
      <GlobalStyles />
      <Sidebar tab={tab} setTab={setTab} shopName={settings.shopName} role={role} canLock={canLock} onLock={lockApp} />
      <div className="main-col">
        <TopBar cashBalance={cashBalance} lowStockCount={lowStockCount} />
        <main className="main-content">
          {tab === "dashboard" && role !== "cashier" && <DashboardView products={products} customers={customers} suppliers={suppliers} sales={sales} purchases={purchases} treasury={treasury} cashBalance={cashBalance} setTab={setTab} />}
          {tab === "pos" && <POSView products={products} customers={customers} settings={settings} sales={sales} returns={returns} onCreateSale={createSale} onCreateReturn={createReturn} showToast={showToast} role={role} />}
          {tab === "inventory" && <InventoryView products={products} onSave={saveProduct} onDelete={deleteProduct} role={role} />}
          {tab === "customers" && role !== "cashier" && <CustomersView customers={customers} sales={sales} treasury={treasury} returns={returns} onSave={saveCustomer} onDelete={deleteCustomer} onPayment={payCustomer} />}
          {tab === "suppliers" && role !== "cashier" && <SuppliersView suppliers={suppliers} purchases={purchases} treasury={treasury} products={products} onSave={saveSupplier} onDelete={deleteSupplier} onPayment={paySupplier} onCreatePurchase={createPurchase} />}
          {tab === "treasury" && role !== "cashier" && <TreasuryView treasury={treasury} cashBalance={cashBalance} onManual={manualTreasury} />}
          {tab === "expenses" && role !== "cashier" && <ExpensesView expenses={expenses} onAdd={addExpense} />}
          {tab === "reports" && role !== "cashier" && <ReportsView sales={sales} products={products} expenses={expenses} customers={customers} returns={returns} treasury={treasury} />}
          {tab === "settings" && role !== "cashier" && <SettingsView
            settings={settings} onSaveSettings={updateSettings}
            allData={{ mk_settings: settings, mk_products: products, mk_customers: customers, mk_suppliers: suppliers, mk_sales: sales, mk_purchases: purchases, mk_returns: returns, mk_treasury: treasury, mk_expenses: expenses }}
            onRestore={restoreBackup} onResetAll={resetAll}
            products={products} customers={customers} suppliers={suppliers} sales={sales} returns={returns} purchases={purchases} expenses={expenses} treasury={treasury}
          />}
        </main>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
